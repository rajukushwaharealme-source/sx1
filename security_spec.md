# Security Specification - Shravion Service Platform

## Data Invariants
1. Users must be authenticated to access any personal or platform-restricted data.
2. Only the Super Admin (`shravion1@gmail.com`) or users with the 'admin' role in their profile have global read/write access.
3. Users can only modify their own profiles (excluding verification and role fields).
4. Messaging access is strictly limited to participants of a thread.
5. Notifications are private to the recipient.
6. Proposals are only visible to the talent, the client, and admins.

## The "Dirty Dozen" Payloads (Denial Tests)
1. **Identity Spoofing**: Attempt to create a user profile for a different UID.
2. **Privilege Escalation**: Attempt to update own role to 'admin'.
3. **Shadow Update**: Attempt to add an `internalNotes` or `isVerified` field to a user profile update.
4. **ID Poisoning**: Attempt to create a document with a 2KB junk-character string as ID.
5. **Unauthorized Message Read**: Attempt to read a chat thread where the user is not a participant.
6. **Notification Hijack**: Attempt to read someone else's notifications.
7. **Relational Sync Bypass**: Attempt to create a message linked to a non-existent thread.
8. **Outcome Locking Bypass**: Attempt to update a project requirement after it's marked 'completed'.
9. **Role Self-Assignment**: Attempt to set `verificationStatus` to 'approved' during signup.
10. **Broad Query Scraping**: Non-admin attempting to list all chat threads without a participant filter.
11. **PII Blanket Leak**: Attempting to read full user profiles (including private fields) without being an owner or admin.
12. **Immortal Field Tampering**: Attempting to change the `createdAt` timestamp on an existing document.

## Test Runner Logic (Draft)
The `firestore.rules.test.ts` should ensure that:
- Any authenticated user can read public user profiles.
- Any authenticated user can view the project marketplace.
- Only admins can access `leads` and `reports`.
- Only admins can see the full `users` list without filters.
- All "Dirty Dozen" payloads result in `PERMISSION_DENIED`.
