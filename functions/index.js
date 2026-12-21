const crypto = require('crypto');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');

initializeApp();
const db = getFirestore();

async function resolveStaffRole(authContext) {
  if (!authContext) return null;
  const claimRole = authContext.token?.role;
  if (claimRole === 'admin' || claimRole === 'advisor') return claimRole;
  const userSnap = await db.collection('users').doc(authContext.uid).get();
  const docRole = userSnap.exists ? userSnap.data().role : null;
  return docRole === 'admin' || docRole === 'advisor' ? docRole : null;
}

/**
 * Generates a short-lived signed URL for a private project brochure ONLY after:
 * 1. Staff has set brochureAuthorized = true and brochureRevoked != true
 * 2. The caller provides the matching scoped brochureAccessToken
 * 3. Token has not expired (if brochureTokenExpiresAt is set)
 */
exports.getAuthorizedBrochureUrl = onCall(async (request) => {
  const { leadId, projectRef, accessToken } = request.data || {};
  if (!leadId || !projectRef || !accessToken) {
    throw new HttpsError('invalid-argument', 'leadId, projectRef, and accessToken are required.');
  }

  const leadSnap = await db.collection('leads').doc(leadId).get();
  if (!leadSnap.exists) {
    throw new HttpsError('not-found', 'Enquiry record not found.');
  }

  const lead = leadSnap.data();
  const storedToken = String(lead.brochureAccessToken || '');
  const providedToken = String(accessToken);

  if (
    !storedToken ||
    storedToken.length !== providedToken.length ||
    !crypto.timingSafeEqual(Buffer.from(storedToken), Buffer.from(providedToken))
  ) {
    throw new HttpsError('permission-denied', 'Invalid brochure access token.');
  }

  if (lead.brochureRevoked === true) {
    throw new HttpsError('permission-denied', 'Brochure access has been revoked.');
  }

  if (!lead.brochureAuthorized || lead.projectRef !== projectRef) {
    throw new HttpsError(
      'permission-denied',
      'Brochure access is pending advisory verification and approval.'
    );
  }

  if (lead.brochureTokenExpiresAt) {
    const expMs = lead.brochureTokenExpiresAt.toMillis
      ? lead.brochureTokenExpiresAt.toMillis()
      : new Date(lead.brochureTokenExpiresAt).getTime();
    if (Date.now() > expMs) {
      throw new HttpsError('permission-denied', 'Brochure access token has expired.');
    }
  }

  const confidentialSnap = await db
    .collection('projects')
    .doc(projectRef)
    .collection('confidential')
    .doc('details')
    .get();

  if (!confidentialSnap.exists || !confidentialSnap.data().brochureStoragePath) {
    throw new HttpsError('not-found', 'Authorized brochure file is not yet uploaded.');
  }

  const filePath = confidentialSnap.data().brochureStoragePath;
  const bucket = getStorage().bucket();
  const [signedUrl] = await bucket.file(filePath).getSignedUrl({
    action: 'read',
    expires: Date.now() + 15 * 60 * 1000, // 15 minutes
  });

  await Promise.all([
    db.collection('leads').doc(leadId).update({
      lastBrochureAccessedAt: FieldValue.serverTimestamp(),
    }),
    db.collection('auditLogs').add({
      action: 'BROCHURE_ACCESSED',
      leadId,
      projectRef,
      createdAt: FieldValue.serverTimestamp(),
    }),
  ]);

  return { signedUrl, expiresInSeconds: 900 };
});

/**
 * Issues a signed Cloudinary upload signature exclusively to authenticated admin/advisor staff.
 * Enforces EXIF/location metadata removal (image_metadata=false) and allowed formats.
 */
exports.getCloudinaryUploadSignature = onCall(async (request) => {
  const role = await resolveStaffRole(request.auth);
  if (!role) {
    throw new HttpsError('permission-denied', 'Admin or advisor authentication required.');
  }

  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (!apiSecret || !apiKey || !cloudName) {
    throw new HttpsError('failed-precondition', 'Cloudinary server credentials are not configured.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'dream-home-finder/projects';
  const allowedFormats = 'jpg,jpeg,png,webp';
  // Cloudinary signature requires parameters sorted alphabetically
  const paramsToSign = `allowed_formats=${allowedFormats}&folder=${folder}&image_metadata=false&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  return {
    signature,
    timestamp,
    folder,
    allowedFormats,
    imageMetadata: false,
    apiKey,
    cloudName,
  };
});

/**
 * Admin-only callable to assign or revoke staff roles ('admin' | 'advisor' | 'none').
 */
exports.setUserRole = onCall(async (request) => {
  const callerRole = await resolveStaffRole(request.auth);
  if (callerRole !== 'admin') {
    throw new HttpsError('permission-denied', 'Only administrators can manage staff roles.');
  }

  const { targetUid, role, displayName, email } = request.data || {};
  if (!targetUid || !['admin', 'advisor', 'none'].includes(role)) {
    throw new HttpsError('invalid-argument', 'Valid targetUid and role (admin|advisor|none) are required.');
  }

  const auth = getAuth();
  await auth.setCustomUserClaims(targetUid, role === 'none' ? {} : { role });

  await db
    .collection('users')
    .doc(targetUid)
    .set(
      {
        role,
        displayName: String(displayName || '').slice(0, 120),
        email: String(email || '').slice(0, 120),
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: request.auth.uid,
      },
      { merge: true }
    );

  await db.collection('auditLogs').add({
    action: 'USER_ROLE_UPDATED',
    targetUid,
    newRole: role,
    actorUid: request.auth.uid,
    createdAt: FieldValue.serverTimestamp(),
  });

  return { success: true, targetUid, role };
});
