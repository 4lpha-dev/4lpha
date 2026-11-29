# Join Us CV uploads

## Upload and verification flow

1. The Join Us form accepts PDF, DOC, or DOCX files up to 10 MiB and obtains a
   Cloudflare Turnstile token.
2. The browser sends the filename, size, and token to
   `/api/join-us/cv-upload-signature`.
3. The server applies a distributed Upstash rate limit, verifies the
   single-use Turnstile token with Cloudflare, validates the requested
   extension and size, then creates a random public ID and signed upload
   parameters. It also returns a short-lived HMAC upload ticket bound to that
   ID.
4. The browser uploads directly to Cloudinary using the signed parameters and
   reports only the returned public ID and upload ticket to the Join Us API.
5. Before saving, the server verifies the ticket and fetches the asset from
   Cloudinary's authenticated Admin API. It checks the public ID, raw resource
   type, private delivery type, dedicated folder, Join Us context marker,
   actual format, and actual byte size. The database stores only verified
   metadata; it does not store or return a delivery URL.

The Cloudinary API secret and Turnstile secret are used only on the server.
The public Cloudinary API key and Turnstile site key are expected to be
available to the browser.

## Required environment

Set these variables in the server deployment environment:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_CV_UPLOAD_PRESET`
- `TURNSTILE_SECRET_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Expose only the Turnstile site key to the browser:

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`

Optional rate-limit settings default to 3 signature requests per IP per 60
seconds:

- `CV_UPLOAD_RATE_LIMIT_REQUESTS`
- `CV_UPLOAD_RATE_LIMIT_WINDOW_SECONDS`

The signature endpoint fails closed with `503` if Upstash or Turnstile is
unavailable or not configured. Configure HTTPS Upstash REST credentials before
enabling production CV uploads. The IP used for limiting should come from a
trusted deployment proxy; configure the proxy to overwrite
`CF-Connecting-IP`, `X-Real-IP`, or `X-Forwarded-For` rather than accepting
client-supplied values.

## Cloudinary setup

Create a **signed** upload preset dedicated to Join Us CVs and set:

- Allowed formats: `pdf`, `doc`, `docx`.
- Maximum file size: `10485760` bytes (10 MiB).
- Resource type: `raw`.
- Delivery type: `private`.
- Folder: `4lpha/cvs`.

The server signs the folder, random public ID, private delivery type, context
marker, timestamp, and preset name. Do not configure this preset for public
delivery, and do not change the folder or private delivery setting without
updating the server verification and this documentation. Cloudinary's preset
restrictions are required in addition to the application's frontend checks;
the application also independently checks the actual asset metadata through
the Admin API.

The Cloudinary API credentials must have permission to read raw resources
through the Admin API. Never put the API secret or Turnstile secret in a
`NEXT_PUBLIC_` variable, browser bundle, or upload response. Do not generate or
store public delivery URLs for CVs.

## Turnstile and rate limiting

Create a Turnstile widget for the Join Us site and configure its allowed
hostnames. Set its site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its secret
in `TURNSTILE_SECRET_KEY`. The widget and server verification use the
`join_us_cv_signature` action. Cloudflare Siteverify rejects invalid,
expired, and already-used tokens; the server fails closed if Siteverify cannot
be reached.

Signature issuance is limited per client IP using Upstash Redis REST. Requests
over the configured limit receive `429` and a `Retry-After` header. Missing or
unavailable rate-limit service configuration returns `503` rather than
silently allowing signature generation.

## Orphaned uploads

An upload may succeed even if saving the application fails. No cleanup job is
implemented in this application. Configure a scheduled server-side
reconciliation task before relying on long-term storage:

1. List only `raw` assets with `private` delivery in `4lpha/cvs`, using the
   Cloudinary Admin API and pagination.
2. Consider only assets older than a safety window (at least 24 hours).
3. Query MongoDB for each candidate's public ID. If MongoDB is unavailable,
   abort the cleanup run.
4. Delete an asset only when a successful database query confirms that no
   Join Us application references it. Use a server-side Cloudinary destroy
   signature; never accept deletion IDs from a browser or request body.
5. Log candidate, deleted, and failed counts without logging CV contents or
   credentials.

The cleanup task should use server-only credentials and be monitored. This
application intentionally does not delete assets from a submission failure
path because a database write can fail ambiguously; deleting immediately
without confirming that no application references the asset could destroy a
valid CV.

## Future administrator access

No CV viewing or downloading endpoint is included. When adding one, require
real server-side administrator authentication and authorization, audit access,
and issue short-lived authenticated Cloudinary access only after authorization.
Never expose the Cloudinary API secret or create permanent public URLs.
