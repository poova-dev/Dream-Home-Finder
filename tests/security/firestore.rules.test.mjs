import { readFileSync } from 'node:fs';
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, addDoc, collection, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getBytes } from 'firebase/storage';

const PROJECT_ID = 'dhf-security-test';
let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
    storage: {
      rules: readFileSync('storage.rules', 'utf8'),
      host: '127.0.0.1',
      port: 9199,
    },
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'projects', 'DHF-PUB-001'), {
      refId: 'DHF-PUB-001',
      corridorId: 'trichy-chennai',
      propertyType: 'villa-plot',
      highwayProximity: 'on-road',
      status: 'published',
    });
    await setDoc(doc(db, 'projects', 'DHF-DFT-001'), {
      refId: 'DHF-DFT-001',
      corridorId: 'trichy-chennai',
      propertyType: 'villa-plot',
      highwayProximity: 'near-highway',
      status: 'draft',
    });
    await setDoc(doc(db, 'projects', 'DHF-PUB-001', 'confidential', 'details'), {
      developerPhone: '+91 90000 00000',
      brochureStoragePath: 'brochures/DHF-PUB-001.pdf',
    });
    await setDoc(doc(db, 'users', 'admin-1'), { role: 'admin' });
    await setDoc(doc(db, 'users', 'advisor-1'), { role: 'advisor' });
    await setDoc(doc(db, 'leads', 'lead-1'), {
      fullName: 'Test Buyer',
      phone: '+91 9876543210',
      type: 'brochure',
      status: 'new',
      consent: true,
      brochureAuthorized: false,
      brochureRevoked: false,
      brochureAccessToken: 'a'.repeat(48),
      createdAtIso: '2026-12-18T00:00:00Z',
    });
  });
});

test('1. Anonymous user can read published projects but NOT draft projects', async () => {
  const anonDb = testEnv.unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(anonDb, 'projects', 'DHF-PUB-001')));
  await assertFails(getDoc(doc(anonDb, 'projects', 'DHF-DFT-001')));
});

test('2. Confidential project documents are blocked from anonymous users and allowed for staff', async () => {
  const anonDb = testEnv.unauthenticatedContext().firestore();
  const advisorDb = testEnv.authenticatedContext('advisor-1', { role: 'advisor' }).firestore();
  await assertFails(getDoc(doc(anonDb, 'projects', 'DHF-PUB-001', 'confidential', 'details')));
  await assertSucceeds(getDoc(doc(advisorDb, 'projects', 'DHF-PUB-001', 'confidential', 'details')));
});

test('3. Unauthorized users cannot read leads; staff can read leads', async () => {
  const anonDb = testEnv.unauthenticatedContext().firestore();
  const regularDb = testEnv.authenticatedContext('random-user', {}).firestore();
  const advisorDb = testEnv.authenticatedContext('advisor-1', { role: 'advisor' }).firestore();
  await assertFails(getDoc(doc(anonDb, 'leads', 'lead-1')));
  await assertFails(getDoc(doc(regularDb, 'leads', 'lead-1')));
  await assertSucceeds(getDoc(doc(advisorDb, 'leads', 'lead-1')));
});

test('4. Privilege escalation attempts on users/{uid} are blocked', async () => {
  const advisorDb = testEnv.authenticatedContext('advisor-1', { role: 'advisor' }).firestore();
  const regularDb = testEnv.authenticatedContext('random-user', {}).firestore();
  const adminDb = testEnv.authenticatedContext('admin-1', { role: 'admin' }).firestore();

  await assertFails(setDoc(doc(regularDb, 'users', 'random-user'), { role: 'admin' }));
  await assertFails(setDoc(doc(advisorDb, 'users', 'advisor-1'), { role: 'admin' }));
  await assertSucceeds(setDoc(doc(adminDb, 'users', 'advisor-1'), { role: 'admin' }));
});

test('5. Malformed or privileged public lead submissions are rejected; valid ones succeed', async () => {
  const anonDb = testEnv.unauthenticatedContext().firestore();
  const validLead = {
    fullName: 'Karthik S',
    phone: '+91 9876543210',
    type: 'buyer',
    status: 'new',
    consent: true,
    brochureAuthorized: false,
    brochureRevoked: false,
    brochureAccessToken: 'b'.repeat(48),
  };

  await assertSucceeds(addDoc(collection(anonDb, 'leads'), validLead));
  // Missing consent
  await assertFails(addDoc(collection(anonDb, 'leads'), { ...validLead, consent: false }));
  // Attempting to pre-authorize brochure
  await assertFails(addDoc(collection(anonDb, 'leads'), { ...validLead, brochureAuthorized: true }));
  // Short/missing access token
  await assertFails(addDoc(collection(anonDb, 'leads'), { ...validLead, brochureAccessToken: 'short' }));
});

test('6. Staff cannot mutate immutable brochureAccessToken on lead update', async () => {
  const advisorDb = testEnv.authenticatedContext('advisor-1', { role: 'advisor' }).firestore();
  await assertSucceeds(updateDoc(doc(advisorDb, 'leads', 'lead-1'), { brochureAuthorized: true, status: 'contacted' }));
  await assertFails(updateDoc(doc(advisorDb, 'leads', 'lead-1'), { brochureAccessToken: 'c'.repeat(48) }));
});

test('7. Advisors cannot delete projects; only Admins can delete projects', async () => {
  const advisorDb = testEnv.authenticatedContext('advisor-1', { role: 'advisor' }).firestore();
  const adminDb = testEnv.authenticatedContext('admin-1', { role: 'admin' }).firestore();
  await assertFails(deleteDoc(doc(advisorDb, 'projects', 'DHF-DFT-001')));
  await assertSucceeds(deleteDoc(doc(adminDb, 'projects', 'DHF-DFT-001')));
});

test('8. Storage restrictions: private brochures blocked from unauthenticated reads; non-images blocked', async () => {
  const anonStorage = testEnv.unauthenticatedContext().storage();
  const advisorStorage = testEnv.authenticatedContext('advisor-1', { role: 'advisor' }).storage();

  await assertFails(getBytes(ref(anonStorage, 'brochures/DHF-PUB-001.pdf')));
  await assertFails(
    uploadBytes(ref(advisorStorage, 'projects/test.txt'), new Uint8Array([1, 2, 3]), {
      contentType: 'text/plain',
    })
  );
  await assertSucceeds(
    uploadBytes(ref(advisorStorage, 'projects/test.webp'), new Uint8Array([1, 2, 3]), {
      contentType: 'image/webp',
    })
  );
});
