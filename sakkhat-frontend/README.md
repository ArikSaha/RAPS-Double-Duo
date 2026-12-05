# SAKKHAT — Updated Frontend Prototype

This is a frontend-only prototype built with HTML, CSS and JavaScript.

## Run on macOS
1. Download and extract `sakkhat-updated.zip`.
2. Open the `sakkhat-updated` folder in VS Code.
3. Open `index.html` in Chrome, or use VS Code Live Server.
4. Internet is needed for the Google font and QRCode.js CDN. The rest of the prototype runs locally.

## Included demo features
- Select single chamber or clinic.
- Clinic selection, department selection and doctor selection.
- Doctor visiting time and appointment fee.
- Emergency checkbox with an additional demo fee of ৳300.
- Patient name privacy option (hide name by default).
- Doctor tablet panel: Start, Next Patient, mark absent by swipe-right or Missed button.
- Missed Queue and QR-based return-to-queue demo.
- Waiting-room display showing current and next serial numbers.

## Important limitations
- This is only a frontend prototype. It does not create real appointments, collect payments, send SMS, or connect to a clinic.
- Demo queue data is held in the current page session and resets on refresh.
- Emergency priority is a doctor-controlled demo queue rule, not medical triage.
- QR Code opens the recovery section of this demo page. A real deployment needs patient authentication and secure appointment verification.
- Clinic, doctor, schedule and fee data are sample data and should be replaced with verified information.
- No backend, database, or AI is included.
