# MASTER PROMPT: Complete Dynamic Architecture Portfolio Website with Admin Dashboard

Act as a Senior Full-Stack Developer, UI/UX Designer, Database Architect, and Security Engineer.

I want you to design and develop a complete, professional, modern, fully dynamic portfolio website for an architectural designer and 3D visualization expert.

This is not just a static portfolio website. It must include a complete backend, database, secure admin dashboard, dynamic content management system, project management, pricing management, visitor ratings, comments, and view tracking.

First understand all requirements carefully, then plan the architecture and implement the complete working application.

Do not create a static demo or a frontend-only prototype. Every major feature must work and connect to the database.

---

# 1. PROJECT OWNER INFORMATION

The portfolio belongs to:

**Name:** MR. shithel

**Professional Identity:**
- Civil Engineer
- Architect
- 3D Visualizer and Render Expert
- Junior Architect and Engineer

**Professional Headline:**
"ARCHITECT, VISUALIZER, AND RENDER EXPERT"

**Main Professional Title:**
"3D VISUALIZER AND RENDER EXPERT"

**Location:** Bangladesh

**Availability:** Freelance and Full-time

**Main Service:** Home Design Solution

**Experience:** More than 5 years of experience, according to the existing portfolio profile.

**Behance Portfolio:**
https://www.behance.net/mrshithel111

**Fiverr Profile:**
https://www.fiverr.com/architect01?up_rollout=true

The existing Behance portfolio should be used as a reference for understanding the owner's professional identity, design style, and portfolio presentation.

Important:
- Do not invent project names, client names, awards, qualifications, or social media URLs.
- Use only information that is provided or can be verified from the reference profile.
- Where information is missing, create editable placeholders in the Admin Dashboard.
- Actual project images will be uploaded by the owner later.

---

# 2. MAIN OBJECTIVE

Build a premium-quality architectural portfolio website where visitors can:

- Explore the owner's architectural and 3D visualization projects.
- View detailed information and images for each project.
- Explore available services.
- View pricing packages.
- Read client testimonials.
- Give ratings and leave comments on individual projects.
- Contact the portfolio owner.

The owner must be able to manage the entire website without writing code.

A separate Admin Dashboard must allow the owner to create, edit, update, publish, unpublish, and delete website content.

All website content must be database-driven.

If the owner changes a project, price, description, image, service, or other content from the Admin Dashboard, the public website must automatically reflect those changes.

---

# 3. LANGUAGE AND DESIGN REQUIREMENTS

**Primary Website Language: Bengali.**

The entire public-facing website should be in Bengali, including:

- Navigation
- Homepage
- About section
- Services
- Project details
- Pricing
- Testimonials
- Contact section
- Buttons
- Footer
- Form labels
- Error and success messages

The Admin Dashboard should also use Bengali labels wherever practical.

Use a high-quality Bengali font such as:
- Hind Siliguri
- Noto Sans Bengali

Design direction:

- Modern
- Minimal
- Premium
- Professional
- Architecture-focused
- Image-oriented
- Clean typography
- Elegant spacing
- Smooth animations
- Consistent visual identity

The design should look like a professional architecture and 3D visualization studio website, not a generic business template.

Use large architectural images, clean project grids, elegant typography, and professional layouts.

Avoid excessive animations, unnecessary gradients, clutter, and oversized decorative elements.

---

# 4. RESPONSIVE DESIGN

The website must work perfectly on:

- Desktop
- Laptop
- Tablet
- Mobile phones

Requirements:

- Mobile-first responsive design.
- Responsive navigation menu.
- Optimized image sizes.
- Touch-friendly buttons.
- Responsive project galleries.
- Responsive admin dashboard.
- No horizontal overflow.
- Proper spacing and readable Bengali typography on small screens.

Test the website at different screen sizes.

---

# 5. PUBLIC WEBSITE STRUCTURE

Create the following pages and sections.

## A. Homepage

The homepage should contain:

1. Professional Hero Section
   - Owner's name.
   - Professional title.
   - Short introduction.
   - Main background or portfolio image.
   - Contact button.
   - View Portfolio button.

2. About Preview
   - Short professional biography.
   - Experience.
   - Professional expertise.
   - Link to the full About page.

3. Featured Projects
   - Display selected projects.
   - Project cover images.
   - Project title.
   - Project category.
   - Project details button.
   - Dynamic project view count where appropriate.

4. Services Overview
   - Display selected services.
   - Service images/icons.
   - Short descriptions.

5. Pricing Overview
   - Display selected pricing packages.
   - Price in Bangladeshi Taka (৳).
   - Package details.

6. Testimonials
   - Display approved testimonials.

7. Contact Call-to-Action
   - Encourage visitors to contact the owner.

8. Footer
   - Navigation links.
   - Contact information.
   - Social media links.
   - Copyright information.

All homepage sections and their content must be manageable through the Admin Dashboard.

The Admin must be able to enable or disable individual homepage sections.

## B. About Page

Include:

- Professional biography.
- Experience.
- Skills and specializations.
- Professional background.
- Work approach.
- Social profile links.
- Profile image.

All information must be editable from the Admin Dashboard.

## C. Portfolio / Projects Page

Create a professional project gallery.

Each project card should display:

- Cover image.
- Project title.
- Category.
- Short description.
- View count.
- Link to project details.

Include category filtering and search functionality.

Possible categories include:

- 2D Floor Plan
- 3D Floor Plan
- 3D Exterior Design
- 3D Interior Visualization
- Building 3D Modeling
- Residential Architecture
- Commercial Architecture
- Landscape and Site Visualization

These are suggested categories. The Admin must be able to create, edit, and delete categories.

## D. Individual Project Details Page

Every project must have its own dynamic URL and details page.

Example:

/projects/project-name

Display:

- Project title.
- Cover image.
- Multiple project images.
- Project description.
- Project category.
- Project location.
- Design type.
- Completion date.
- Project-specific details.
- Image gallery.
- View count.
- Average rating.
- Total number of ratings.
- Visitor comments.
- Comment submission form.

The Admin must be able to add multiple images to one project, choose a cover image, reorder images, and remove images.

Use a professional image gallery with a lightbox or full-screen image preview.

## E. Services Page

Create a separate services page.

Each service should have:

- Service title.
- Description.
- Image or icon.
- Optional starting price.
- Relevant project examples.
- Contact button.

The Admin can add, edit, delete, enable, or disable services.

## F. Pricing Page

Create a dedicated pricing page.

Each pricing package should support:

- Package name.
- Price in BDT (৳).
- Short description.
- Features list.
- Number of revisions.
- Delivery time.
- Optional package image.
- Package status (active/inactive).
- Featured package option.

The Admin must be able to add, edit, delete, and manage all pricing packages.

Do not hardcode package information.

## G. Contact Page

Include:

- Contact form.
- Name.
- Email.
- Phone number (optional).
- Subject.
- Message.
- Social media links.
- Fiverr profile link.
- Other contact information.

Save submitted inquiries in the database.

The Admin must be able to view and manage contact messages.

---

# 6. PROJECT VIEW COUNTER SYSTEM

Each project must have a view counter.

Important requirements:

- Every newly created project must start with an initial view count of 100.
- When visitors open the individual project details page, the view count should increase.
- Repeated page refreshes from the same visitor should not continuously increase the counter.
- Use anonymous visitor/session-based tracking with a reasonable time window, such as 24 hours.
- Do not require visitors to log in.
- Do not collect unnecessary personal information.
- Store view information securely in the database.
- Display the total view count on the project details page.
- The Admin should be able to see project view statistics.

The initial value of 100 must be treated as a starting count, not as 100 actual verified visitors.

The counter must persist after refreshes and server restarts.

---

# 7. DYNAMIC RATING SYSTEM

Each project must have its own independent rating system.

Requirements:

- Initial displayed rating: 4.75 out of 5.
- Visitors can submit a rating from 1 to 5 stars.
- Rating submission must not require an account, email, OTP, or login.
- After visitor ratings are submitted, calculate the actual average rating dynamically.
- Display the average rating out of 5.
- Display the total number of ratings.
- Only approved ratings should be included in the public average.
- Prevent repeated rating spam as much as reasonably possible using anonymous session/browser-based controls and server-side rate limiting.

Rating calculation:

Average Rating = Sum of Approved Ratings / Total Approved Ratings

Initial display logic:

- If a project has no approved visitor ratings, display 4.75/5 as its initial rating.
- Once approved visitor ratings exist, display the calculated average from those ratings.
- Clearly distinguish the initial rating from actual visitor ratings in the Admin Dashboard.

Do not permanently display 4.75 while claiming it is the real visitor average.

---

# 8. COMMENT AND REVIEW SYSTEM

Visitors must be able to comment on individual projects without any complicated process.

This is a very important requirement.

Visitor experience:

- Visitors can open a project's comment section.
- They can write and submit a comment directly.
- No email required.
- No OTP required.
- No account registration required.
- No login required.
- No verification process.
- The process should be simple and user-friendly.

Comment form:

- Name (optional).
- Comment (required).
- Optional star rating from 1 to 5.

If the visitor does not provide a name, display the comment as "Anonymous" or "অজ্ঞাত দর্শক".

Privacy:

- Do not request or store visitor email addresses.
- Do not publicly expose any private visitor information.
- Do not require personal information to submit a comment.

Moderation:

- Save submitted comments in the database.
- New comments should have a pending status by default.
- Only Admin-approved comments should appear publicly.
- Admin can approve, hide, or delete comments.
- Admin can view all comments grouped by project.
- Admin can identify spam and inappropriate comments.

Add reasonable server-side validation, spam protection, and rate limiting without making the visitor experience difficult.

Comments and ratings should be associated with the correct project.

If a visitor submits a comment and rating together, store them as one review submission where appropriate.

---

# 9. TESTIMONIAL MANAGEMENT

Create a separate testimonial management system.

Admin can:

- Add testimonials manually.
- Edit testimonials.
- Delete testimonials.
- Publish/unpublish testimonials.
- Add client name.
- Add client designation (optional).
- Add testimonial text.
- Add client image (optional).
- Add rating (optional).

Only published testimonials should appear publicly.

---

# 10. SECURE ADMIN DASHBOARD

Create a completely separate Admin Dashboard.

Suggested route:

/admin

The Admin Dashboard must be protected by authentication.

Only authorized Admin users can access it.

The public must never be able to access administrative functionality.

## Admin Dashboard Overview

Display:

- Total projects.
- Published projects.
- Total project views.
- Total comments.
- Pending comments.
- Total approved ratings.
- Average rating.
- Total services.
- Total pricing packages.
- New contact inquiries.

## Admin Management Modules

### A. Website Settings

Admin can edit:

- Website name.
- Logo.
- Favicon.
- Hero heading.
- Hero description.
- About content.
- Contact details.
- Phone number.
- Email address.
- Social media links.
- Footer text.
- Copyright text.
- Navigation labels.
- SEO title and description.

### B. Project Management

Admin can:

- Create projects.
- Edit projects.
- Delete projects.
- Publish/unpublish projects.
- Feature/unfeature projects.
- Add project categories.
- Upload multiple images.
- Change cover images.
- Reorder gallery images.
- Edit descriptions.
- Manage project metadata.
- View project statistics.
- Manage project comments and ratings.

### C. Service Management

Admin can:

- Add services.
- Edit services.
- Delete services.
- Upload service images.
- Enable/disable services.
- Change display order.

### D. Pricing Management

Admin can:

- Add pricing packages.
- Edit pricing packages.
- Delete pricing packages.
- Change prices.
- Edit package features.
- Change delivery times.
- Enable/disable packages.
- Feature selected packages.

### E. Comment Management

Admin can:

- View all comments.
- Filter comments by project.
- Approve comments.
- Hide comments.
- Delete comments.
- View pending comments.

### F. Testimonial Management

Admin can manage all testimonials.

### G. Contact Inquiry Management

Admin can:

- View submitted messages.
- Mark messages as read/unread.
- Archive messages.
- Delete messages.

### H. Media Management

Create a media management system for uploaded images.

Admin can upload, view, reuse, and delete media files when they are no longer used by any published content.

### I. Admin Account Management

Implement secure authentication.

Do not expose admin credentials or secrets in frontend code.

Use secure password handling and authorization policies.

---

# 11. DATABASE ARCHITECTURE

Use a proper relational database.

Suggested tables:

1. profiles / admin_users
2. site_settings
3. pages
4. projects
5. project_categories
6. project_images
7. project_views
8. project_ratings
9. project_comments
10. services
11. pricing_packages
12. testimonials
13. contact_messages
14. media_files

Design the database with proper:

- Primary keys.
- Foreign keys.
- Indexes.
- Timestamps.
- Relationships.
- Validation constraints.
- Appropriate status fields.

All project, service, pricing, testimonial, and website settings content must come from the database.

Do not store important website content in hardcoded frontend arrays.

Use database migrations or SQL schema files so the project can be reproduced.

---

# 12. RECOMMENDED TECHNOLOGY STACK

Use the following stack unless there is a strong technical reason to choose otherwise.

Frontend:
- Next.js or React.
- TypeScript.
- Tailwind CSS.
- Modern reusable UI components.

Backend:
- Supabase.

Database:
- Supabase PostgreSQL.

Authentication:
- Supabase Auth for Admin only.

Storage:
- Supabase Storage for project images, profile images, service images, and other media.

Security:
- Supabase Row Level Security (RLS).
- Secure server-side operations.
- Input validation.
- Rate limiting.
- Proper access control.

Version Control:
- Git and GitHub.

Deployment:
- Choose a suitable free-tier hosting option.
- Keep deployment simple and beginner-friendly.
- Explain any free-tier limitations.

Prefer free and open-source solutions wherever practical.

Do not introduce paid services or APIs unless they are genuinely necessary.

Never expose Supabase service-role keys or other secret credentials in client-side code.

---

# 13. SECURITY REQUIREMENTS

Security is essential.

Implement:

- Admin authentication.
- Role-based authorization where needed.
- Database Row Level Security.
- Public read access only for published content.
- Admin-only content modification.
- Secure image upload validation.
- File type and file size restrictions.
- Server-side input validation.
- XSS protection.
- Spam protection.
- Rate limiting for public forms.
- Protection against unauthorized database modifications.

Anonymous visitors must be able to submit comments and ratings, but they must not be able to modify or delete other people's submissions or directly approve content.

Use secure database policies and server-side validation for public submissions.

---

# 14. SEO AND PERFORMANCE

Implement:

- SEO-friendly URLs.
- Dynamic page titles.
- Meta descriptions.
- Open Graph metadata.
- Sitemap.
- Robots.txt.
- Structured metadata where appropriate.
- Optimized images.
- Lazy loading.
- Responsive image delivery.
- Good loading performance.
- Accessible semantic HTML.

Each project should have its own SEO title and description.

---

# 15. UI/UX EXPECTATIONS

The public website should feel like a premium architecture portfolio.

Design the following elements carefully:

- Hero section.
- Navigation.
- Project cards.
- Image gallery.
- Project details.
- Rating stars.
- Comment section.
- Service cards.
- Pricing cards.
- Testimonials.
- Contact forms.
- Footer.

Use consistent design tokens for:

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Buttons.
- Cards.

Use subtle transitions and animations.

The Admin Dashboard should be clean, organized, and easy to operate for a non-technical user.

The Admin should not need to understand programming to manage website content.

---

# 16. IMPORTANT DEVELOPMENT RULES

Follow these rules strictly:

1. Do not build only a frontend prototype.
2. Do not use fake or hardcoded project data as the final solution.
3. Do not create buttons that look functional but do nothing.
4. Connect all major features to the real database.
5. Make the Admin Dashboard functional.
6. Make project image uploads work.
7. Make project creation, editing, deletion, and publishing work.
8. Make the pricing and service management modules work.
9. Make view tracking persistent.
10. Make ratings dynamically calculated.
11. Make comments save to the database.
12. Make comment moderation functional.
13. Ensure public visitors cannot access Admin functions.
14. Do not require visitor login, email, or OTP for comments and ratings.
15. Do not expose secret keys.
16. Ensure the website works on mobile devices.
17. Keep the code clean, modular, reusable, and maintainable.
18. Do not remove a requested feature without explaining why.
19. Do not claim a feature works unless it has actually been implemented and tested.

---

# 17. DEVELOPMENT WORKFLOW

Before starting implementation:

First, analyze all requirements.

Then create:

1. Project architecture.
2. Folder structure.
3. Database schema.
4. Database relationship design.
5. Public website page structure.
6. Admin Dashboard structure.
7. Authentication and security strategy.
8. Deployment plan.

After planning, implement the application in logical phases.

Suggested phases:

**Phase 1:** Project setup, design system, and responsive layout.

**Phase 2:** Database schema, Supabase configuration, and authentication.

**Phase 3:** Public website and dynamic homepage.

**Phase 4:** Project management and image gallery.

**Phase 5:** Services and pricing management.

**Phase 6:** View counter, dynamic ratings, and comment system.

**Phase 7:** Testimonials and contact inquiry management.

**Phase 8:** Complete Admin Dashboard.

**Phase 9:** Security, validation, responsive testing, and bug fixing.

**Phase 10:** Deployment and documentation.

Do not stop after generating the plan. Continue implementing the application.

If you need Supabase credentials, API keys, or other configuration values, ask me for them and explain exactly where to obtain them.

Do not invent credentials or pretend the backend is connected before it actually is.

---

# 18. FINAL DELIVERABLES

At the end, provide:

- Complete source code.
- Working public website.
- Working Admin Dashboard.
- Database SQL schema and migrations.
- Supabase configuration instructions.
- Environment variable example file.
- Image upload configuration.
- Admin account setup instructions.
- Local development instructions.
- GitHub setup instructions.
- Deployment instructions.
- Security configuration instructions.
- A list of all completed and tested features.

Also explain how the website owner can independently:

- Log in to the Admin Dashboard.
- Add a new project.
- Upload project images.
- Edit website text.
- Add a service.
- Change pricing.
- Moderate comments.
- Review ratings.
- Update contact information.

The final result must be a complete, maintainable, database-driven Bengali architecture portfolio website.

**Most important:** Build a real working application, not just a visually attractive mockup. Prioritize functionality, security, maintainability, responsive design, and ease of content management.

# ADDENDUM (overrides anything above that conflicts)
- Keep the initial view count of 100 and initial rating of 4.75 as specified.
- Experience (e.g. "5+ years"), professional titles (Civil Engineer, Architect,
  Junior Architect, etc.) and headline must be editable in Admin. Admin can add,
  edit, hide, reorder and delete titles. Do not hardcode them.
- Stop after each phase, list what was tested, and wait for my approval.
  This replaces "Do not stop after generating the plan".
- Disable public signup in Supabase Auth. All admin RLS policies must check an admin role.
- Star-only ratings are auto-approved (rate limited). Text comments stay pending.
- Compress uploads to WebP (max 2000px wide) and create thumbnails.
- Host on Cloudflare or Netlify, not Vercel Hobby.
- Spam protection: honeypot + Cloudflare Turnstile.
- Add a WhatsApp contact button (number editable in Admin).
- Use English slugs for project URLs.
- Add a database and media backup/export guide.
- Do not rely on reading Behance/Fiverr links; use content I provide.

# COLOR SYSTEM & SECTION ORDER (ADDENDUM)
- Apply all colors via CSS variables in `src/app/globals.css` (no hardcoded hex in components):
  - `#ffffff`: main page background, cards, text on dark areas
  - `#353535` (Graphite): body text, headings, footer background, admin sidebar
  - `#284b63` (Yale Blue): primary buttons, links, active menu item, CTA band
  - `#3c6e71` (Stormy Teal): hover states, category badges, icons, small accents
  - `#d9d9d9` (Dust Grey): alternate section backgrounds, borders, dividers, skeletons
- Contrast rule: Do not use small Stormy Teal text on Dust Grey (low contrast).
- Section styles:
  - Header: white, Graphite text, thin Dust Grey bottom border
  - Hero: image with a Graphite overlay, white text, Yale Blue button
  - Projects: white
  - Services: Dust Grey at light opacity
  - Pricing: white, featured package with Yale Blue header
  - About: Dust Grey at light opacity
  - Testimonials: white
  - Contact CTA: Yale Blue, white text
  - Footer: Graphite, white text
- Menu & homepage order: হোম, প্রজেক্ট, সেবা, মূল্য তালিকা, আমার সম্পর্কে, যোগাযোগ (Testimonials sit just before যোগাযোগ).
- Admin-editable theme colors: Admin can change theme colors (`primary`, `accent`, `dark`, `muted`) in Website Settings. Store them in `site_settings`, apply them as CSS variables at runtime, validate hex values, warn on low contrast, and provide a "Reset to default" button.
- Admin বাংলা / English language switch: Admin panel only (including `/admin/login`) provides a `বাংলা | English` switch remembered in the `admin_locale` cookie (default `bn`). All admin labels, buttons, validation, confirm dialogs, and toast messages (including server action & upload messages) must live in `src/lib/i18n/dictionaries/bn.ts` and `en.ts`. Public website stays Bengali-only and unchanged.