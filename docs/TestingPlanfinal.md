**Project Name:** ToolPool  
**Version:** 1.0  

## Actors
- Customer/User User1: A ToolPool user who can both post tools for rent and rent tools from other users. In the demo, U1 posts tools and User2 rents them.
- Admin A: The admin

## Use Cases
In order

#### 1. Customer/User: Register & manage profile
1. User U1 creates an account with name, email, phone number, location and password.
2. U1 views their profile, changes their location and saves.
3. U1 refreshes the page and sees the saved location.
4. U1 logs out. User U2 then creates an account the same way.

#### 2. Customer/User: Post a tool
1. U1 logs in.
2. U1 posts a Power Drill with description, category, daily price $10.00 and deposit $25.00.
3. U1 posts a Power Washer the same way.
4. U1 opens "My Tools" and sees both tools marked as listed.
5. U1 logs out.

#### 3. Customer/User: Browse tools & view the owner
1. U2 logs in and opens the Listings page. The Power Drill and Power Washer appear.
2. U2 opens the Power Drill and sees its description, daily price, deposit and owner.
3. U2 views U1's profile to get contact information.

#### 4. Customer/User: Book a tool
1. U2 selects the Power Drill, enters a start date of today and an end date two days later, and books it.
2. The system saves the rental as requested, with a total price of $20.00.
3. U2 opens "My Rentals" and sees the rental.

#### 5. Customer/User: Leave a review
1. U2 marks the rental from use case 4 as returned (completed) in "My Rentals".
2. U2 gives 5 stars, writes a short comment and submits.
3. The review appears on the Power Drill's page without delay.
4. U2 tries to review the same rental again. The system rejects it.

#### 6. Customer/User: View reviews, edit & unlist a tool
1. U1 logs in, opens the Power Drill and reads U2's review.
2. U1 opens "My Tools" and changes the daily price of the Power Drill to $12.00.
3. U1 unlists the Power Washer.
4. The Power Washer no longer appears on the Listings page. The Power Drill shows the new price.

#### 8. Admin: 

## CROSS-CUTTING TEST SCENARIOS (Non-Functional Requirements)

### Performance Requirements

**Scenario P1: Post a tool in 2 seconds or less**
- **Setup:** App running and warmed up. U1 is logged in with the tool form filled in.
- **Steps:**
  1. Click the button to post the tool and measure the time until the success message appears (browser developer tools, Network tab).
  2. Repeat 10 times with different tool names.
- **Expected Outcome:** At least 95% of posts complete in 2 seconds or less (with 10 tries, all 10), and each tool is saved and visible on the Listings page.
