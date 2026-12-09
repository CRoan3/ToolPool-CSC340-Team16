**Project Name:** ToolPool  
**Version:** 1.0  
**Date:** 2026-12-08  
**Purpose:** Demonstrate that ToolPool, a peer-to-peer tool rental platform, implements the use cases for each actor and that data is stored in and retrieved from the database.

## Actors
- Provider P: A ToolPool user who posts a tool for others to rent (P1).
- Customer C: A ToolPool user who rents a tool from a provider (C1).
- Service S: A tool listing posted on ToolPool (S1: Power Drill, S2: Power Washer).
- SysAdmin A: Monitors users and reports (A1).

## Use Cases
Run the use cases in order. Later steps use data created by earlier ones.

#### 1. Provider: US‑PROV‑001 — Register & manage profile
1. Provider P1 creates an account with name, email, phone number, location and password.
2. P1 views their profile, changes their location and saves.
3. P1 refreshes the page and sees the saved location.
4. P1 logs out.

#### 2. Provider: US‑PROV‑002 — Post a tool
1. P1 logs in.
2. P1 posts S1 (Power Drill) with description, category, daily price $10.00 and deposit $25.00.
3. P1 posts S2 (Power Washer) the same way.
4. P1 opens "My Tools" and sees S1 and S2 marked as listed.
5. P1 logs out.

#### 3. Customer: US‑CUST‑001 — Register & manage profile
1. Customer C1 creates an account.
2. C1 edits their profile to update their phone number and location.
3. C1 logs out and logs back in. The changes are still there.

#### 4. Customer: US‑CUST‑002 — Browse tools & view the provider
1. C1 opens the Listings page and sees S1 and S2.
2. C1 opens S1 and sees its description, daily price, deposit and owner.
3. C1 views P1's profile to get contact information.

#### 5. Customer: US‑CUST‑003 — Book a tool
1. C1 selects S1, enters a start date of today and an end date two days later, and books it.
2. The system saves the rental as requested, with a total price of $20.00.
3. C1 sees the rental in their list of rentals.

#### 6. Customer: US‑CUST‑004 — Leave a review
1. P1 (or C1) marks the rental from use case 5 as completed when S1 is returned.
2. C1 opens the completed rental, gives 5 stars, writes a short comment and submits.
3. The review appears on S1's page without delay.
4. C1 tries to review the same rental again. The system rejects it.

#### 7. Provider: US‑PROV‑003 — View reviews, edit & unlist a tool
1. P1 logs in, opens S1 and reads C1's review.
2. P1 opens "My Tools" and changes the daily price of S1 to $12.00.
3. P1 unlists S2.
4. S2 no longer appears on the Listings page. S1 shows the new price.

#### 8. SysAdmin: US‑ADMIN‑001 — Review reports & remove suspicious users
1. C1 reports a prepared test user, U1, with a reason.
2. A1 opens the Admin Dashboard and sees the report under Reported Users.
3. A1 bans U1 and marks the report resolved.
4. U1 tries to log in and is refused.
5. A1 removes a second test user, U2, who has no tools, rentals, reviews or reports.

## CROSS-CUTTING TEST SCENARIOS (Non-Functional Requirements)

### Performance Requirements

**Scenario P1: Post a tool in 2 seconds or less**
- **Setup:** App running and warmed up. P1 is logged in with the tool form filled in.
- **Steps:**
  1. Click the button to post the tool and measure the time until the success message appears (browser developer tools, Network tab).
  2. Repeat 10 times with different tool names.
- **Expected Outcome:** At least 95% of posts complete in 2 seconds or less (with 10 tries, all 10), and each tool is saved and visible on the Listings page.

**Scenario P2: Submit a review in 2 seconds or less**
- **Setup:** App running and warmed up. C1 has 10 completed rentals that have not been reviewed.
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
- **Setup:** An existing account for C1. Browser developer tools open.
- **Steps:**
  1. Log in with C1's email and a wrong password, then with an email that has no account.
  2. Log in correctly and inspect the server's response.
- **Expected Outcome:** Both failed attempts show "Invalid email or password." The successful response does not contain the password.

### Usability Requirements

**Scenario U1: A new provider can post a tool quickly**
- **Setup:** A logged-in user who has not posted a tool before.
- **Steps:**
  1. Starting on the home page, find the tool posting form.
  2. Fill it in and submit.
- **Expected Outcome:** The tool is posted in under 2 minutes without help.

**Scenario U2: A customer can leave a review quickly**
- **Setup:** C1 is logged in and has a completed rental with no review.
- **Steps:**
  1. Starting on the home page, find the completed rental.
  2. Choose a star rating, type one sentence and submit.
- **Expected Outcome:** The review is submitted in under 30 seconds, in no more than 5 clicks plus typing.
