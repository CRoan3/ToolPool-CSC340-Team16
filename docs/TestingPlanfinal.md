**Project Name:** ToolPool  
**Version:** 1.0  
**Date:** 2026-12-09  
**Purpose:** Demonstrate that ToolPool, a peer-to-peer tool rental platform, implements the use cases for each actor and that data is stored in and retrieved from the database.

## Actors
- Customer/User U: A ToolPool user who can both post tools for rent and rent tools from other users. In the demo, U1 posts tools and U2 rents them.
- Admin A: A system administrator who reviews reports and removes suspicious users (A1).

## Use Cases
Run the use cases in order. Later steps use data created by earlier ones.

#### 1. Customer/User: US‑USER‑001 — Register & manage profile
1. User U1 creates an account with name, email, phone number, location and password.
2. U1 views their profile, changes their location and saves.
3. U1 refreshes the page and sees the saved location.
4. U1 logs out. User U2 then creates an account the same way.

#### 2. Customer/User: US‑USER‑002 — Post a tool
1. U1 logs in.
2. U1 posts a Power Drill with description, category, daily price $10.00 and deposit $25.00.
3. U1 posts a Power Washer the same way.
4. U1 opens "My Tools" and sees both tools marked as listed.
5. U1 logs out.

#### 3. Customer/User: US‑USER‑003 — Browse tools & view the owner
1. U2 logs in and opens the Listings page. The Power Drill and Power Washer appear.
2. U2 opens the Power Drill and sees its description, daily price, deposit and owner.
3. U2 views U1's profile to get contact information.

#### 4. Customer/User: US‑USER‑004 — Book a tool
1. U2 selects the Power Drill, enters a start date of today and an end date two days later, and books it.
2. The system saves the rental as requested, with a total price of $20.00.
3. U2 opens "My Rentals" and sees the rental.

#### 5. Customer/User: US‑USER‑005 — Leave a review
1. U2 marks the rental from use case 4 as returned (completed) in "My Rentals".
2. U2 gives 5 stars, writes a short comment and submits.
3. The review appears on the Power Drill's page without delay.
4. U2 tries to review the same rental again. The system rejects it.

#### 6. Customer/User: US‑USER‑006 — View reviews, edit & unlist a tool
1. U1 logs in, opens the Power Drill and reads U2's review.
2. U1 opens "My Tools" and changes the daily price of the Power Drill to $12.00.
3. U1 unlists the Power Washer.
4. The Power Washer no longer appears on the Listings page. The Power Drill shows the new price.

#### 7. Customer/User: US‑USER‑007 — Report a user
1. U2 reports a prepared test user, U3, with a reason.
2. The system confirms the report was sent.

#### 8. Admin: US‑ADMIN‑001 — Review reports & remove suspicious users
1. Admin A1 opens the Admin Dashboard and sees the report about U3 under Reported Users.
2. A1 bans U3 and marks the report resolved.
3. U3 tries to log in and is refused.
4. A1 removes a second test user, U4, who has no tools, rentals, reviews or reports.

## CROSS-CUTTING TEST SCENARIOS (Non-Functional Requirements)

### Performance Requirements

**Scenario P1: Post a tool in 2 seconds or less**
- **Setup:** App running and warmed up. U1 is logged in with the tool form filled in.
- **Steps:**
  1. Click the button to post the tool and measure the time until the success message appears (browser developer tools, Network tab).
  2. Repeat 10 times with different tool names.
- **Expected Outcome:** At least 95% of posts complete in 2 seconds or less (with 10 tries, all 10), and each tool is saved and visible on the Listings page.

**Scenario P2: Submit a review in 2 seconds or less**
- **Setup:** App running and warmed up. U2 has 10 completed rentals that have not been reviewed.
- **Steps:**
  1. Submit a review and measure the time until it appears on the page.
  2. Repeat once for each remaining rental.
- **Expected Outcome:** At least 95% of reviews are saved and shown in 2 seconds or less (with 10 tries, all 10).

### Security & Privacy Requirements

**Scenario S1: Banned users cannot log in**
- **Setup:** A test account that A1 has banned.
- **Steps:**
  1. Open the Login page.
  2. Enter the banned account's correct email and password.
- **Expected Outcome:** Login is refused with "This account has been banned."

**Scenario S2: Login does not expose account information**
- **Setup:** An existing account for U2. Browser developer tools open.
- **Steps:**
  1. Log in with U2's email and a wrong password, then with an email that has no account.
  2. Log in correctly and inspect the server's response.
- **Expected Outcome:** Both failed attempts show "Invalid email or password." The successful response does not contain the password.

### Usability Requirements

**Scenario U1: A new user can post a tool quickly**
- **Setup:** A logged-in user who has not posted a tool before.
- **Steps:**
  1. Starting on the home page, find the tool posting form.
  2. Fill it in and submit.
- **Expected Outcome:** The tool is posted in under 2 minutes without help.

**Scenario U2: A user can leave a review quickly**
- **Setup:** U2 is logged in and has a completed rental with no review.
- **Steps:**
  1. Starting on the home page, find the completed rental.
  2. Choose a star rating, type one sentence and submit.
- **Expected Outcome:** The review is submitted in under 30 seconds, in no more than 5 clicks plus typing.
