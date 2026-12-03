# Omnique

PROJECT: OMNIQUE — Premium Online Barber Appointment System

Create a modern, premium, responsive website for OMNIQUE, an online barber appointment booking system.

You will receive 5 reference images:

Visual Inspiration: Haven Realty luxury real estate website. Use this image ONLY as a visual and aesthetic reference.

Use Case Diagram: Defines the system actors and available features.

Activity Diagram: Defines the detailed customer booking workflow.

Class Diagram: Defines the system's data structure and relationships.

Sequence Diagram: Defines how the customer, website interface, controllers, availability service, repository, and database interact.

Study all five images before generating the website. The UML diagrams are the functional and technical source of truth. The Haven Realty screenshot is only the visual design reference.

1. VISUAL DESIGN DIRECTION

Recreate the visual atmosphere of the Haven Realty reference, but adapt it to a premium barber shop brand.

Design characteristics:

Dark luxury aesthetic.

Deep black, charcoal, and dark navy backgrounds.

Elegant gold or champagne-gold accents.

White and muted gray typography.

Large editorial-style serif headlines combined with clean sans-serif body text.

Premium photography featuring modern barber shops, barber chairs, grooming tools, and professional barbers.

Subtle glassmorphism for selected information panels.

Rounded cards with thin borders and subtle shadows.

Spacious layouts with strong visual hierarchy.

Smooth hover states and subtle transitions.

Premium, sophisticated, minimal, and professional appearance.

Avoid:

Bright, colorful layouts.

Generic dashboard templates.

Excessive gradients.

Cartoon illustrations.

Overly complicated navigation.

The result should feel like a premium international barber brand, not a generic appointment management template.

2. SYSTEM ACTORS AND ROLES

The system has two primary actors:

Customer

Register an account.

Login.

View available outlets and services.

Create and manage personal bookings.

View appointment information and booking confirmation.

Admin / Owner

Login to the admin dashboard.

Manage customer bookings and appointment statuses.

Manage barber outlets.

Manage the global service catalog.

Manage capster information.

Manage capster working schedules.

Implement role-based navigation and access control. Customers must not access administrative pages.

3. CUSTOMER WEBSITE PAGES

A. Homepage

Create a premium landing page inspired by the Haven Realty screenshot.

Include:

OMNIQUE logo and navigation bar.

Hero section with a large barber shop photograph.

Main headline: "Your Style. Your Time. Your OMNIQUE."

Short brand description.

Primary CTA: "Book an Appointment".

Secondary CTA: "Explore Our Services".

Outlet and service information preview.

Premium visual presentation of the barber experience.

Footer with basic brand information.

Keep the homepage visually rich but do not introduce unrelated business features.

B. Registration Page

Create a registration form with:

Full name.

Email.

Phone number.

Password.

Validate required fields, input formats, and duplicate email or phone numbers.

Display registration success or error feedback.

C. Login Page

Provide login for both Customer and Admin/Owner.

Include:

Email or username.

Password.

Login button.

Appropriate error messages.

Redirect users to pages according to their roles.

D. Outlet and Service Catalog

Display available barber outlets with:

Outlet name

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://omnique.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bb62a5f4-57cc-4dfc-b6d1-70502de5a5f4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
