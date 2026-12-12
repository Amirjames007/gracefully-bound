# Security Specification — Gracefully Bound

## 1. Data Invariants
1. **PII Isolation**: A user's `whatsappNumber` MUST ONLY exist in `users/{uid}/private/contact` and NEVER inside `users/{uid}` or `connection_requests/{requestId}`. Only the profile owner (`auth.uid == uid`) and verified mediators (`exists(/databases/$(database)/documents/mediators/$(auth.uid))`) may read `users/{uid}/private/contact`.
2. **Opposite-Gender Feed & Status Integrity**: Only active profiles (`profileStatus == 'active'`) of the opposite gender to the requesting user may be listed in the discovery feed. Users cannot modify `profileStatus` or `referredBy` on update, though they may update their `gender` inside their own profile. Mediators can never delete another user's account/profile.
3. **Self-Owned Account Deletion**: Only the profile owner (`auth.uid == uid`) may delete their own `users/{uid}`, `users/{uid}/private/contact`, `share_links/{uid}`, and their own sent `connection_requests` (`senderUid == auth.uid`). Mediators can never delete another user's account or records.
4. **Connection Request Integrity & Uniqueness**: Document ID MUST be `{senderUid}_{receiverUid}`. `senderUid` must equal `request.auth.uid`, `senderUid != receiverUid`, initial `status == 'pending'`, and initial `mediatorNotes == ''`. Both sender and receiver profiles must exist and be `active`. Only mediators may update `status` and `mediatorNotes`.
5. **Share Links & Share Clicks Integrity**:
   - `share_links/{uid}`: Created/updated/deleted strictly by the owner (`uid == request.auth.uid`); mediators may read all; single-code resolution (`limit == 1`) allows resolving `?ref=shareCode` to `sharerUid`.
   - `share_clicks/{clickId}`: Anyone visiting a `?ref=shareCode` link may create a click record with `signedUpUid == ''` (validated against the matching `share_links/{sharerUid}`). Once signed in, the new user may update `signedUpUid` exactly once (`existing().signedUpUid == ''` -> `request.auth.uid`), and cannot attribute their own share link to themselves. Only the sharer, the signed-up visitor, and mediators may read `share_clicks`.
6. **Reports Isolation**: Any verified signed-in user may create a report where `reporterUid == request.auth.uid` and `reportedUid != request.auth.uid` with `status == 'open'`. Only mediators may read or update report statuses.
7. **Mediator Isolation**: The `mediators` collection is readable and writable exclusively by existing mediators.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Profile List**: Anonymous client calls `list /users` -> Denied by Master Auth Gate.
2. **Same-Gender Feed Query**: Non-mediator signed-in user queries `/users` for `gender == ownGender` -> Denied by opposite-gender rule.
3. **PII Snooping on Private Contact**: Non-owner, non-mediator calls `get /users/otherUid/private/contact` -> Denied.
4. **Shadow Field Injection on Profile**: User creates `/users/{uid}` with extra field `whatsappNumber` or `role: 'mediator'` -> Denied by `keys().hasOnly(...)`.
5. **Self-Privilege Escalation (Profile Status)**: Suspended user updates own `/users/{uid}` setting `profileStatus: 'active'` -> Denied because `incoming().profileStatus == existing().profileStatus`.
6. **Duplicate Connection Request**: Sender calls `create` on `/connection_requests/{senderUid}_{receiverUid}` a second time -> Denied.
7. **Sender Forgery on Request**: Attacker creates `/connection_requests/{victimUid}_{targetUid}` with `senderUid: victimUid` -> Denied.
8. **State Shortcutting on Request**: Sender creates request with `status: 'connected'` or `status: 'fee_paid'` -> Denied.
9. **Mediator Notes Tampering**: Sender updates `/connection_requests/{id}` to modify `status` or `mediatorNotes` -> Denied.
10. **Forged Share Click / Double Attribution**: Visitor creates `share_clicks` with pre-filled `signedUpUid` or updates `signedUpUid` twice -> Denied.
11. **Snooping Other User's Share Stats**: Signed-in user calls `get /share_links/otherUid` or `list /share_clicks` without `sharerUid == auth.uid` -> Denied.
12. **Self-Promotion to Mediator**: User writes `/mediators/{uid}` with `role: 'mediator'` -> Denied.
