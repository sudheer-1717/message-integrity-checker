# Message Integrity Checker / Data Integrity Simulator

This project simulates how message integrity is verified during transmission by combining a plaintext message with a cryptographic digest. It is a client-side, vanilla JavaScript implementation that demonstrates how hashing detects tampering in transit.

## What Message Integrity Means

Message integrity ensures that data received is exactly what was sent. A sender computes a digest (hash) of the message and sends `message || digest`. The receiver recomputes the digest and compares it with the received digest to confirm that the message was not altered.

## MD5 and SHA-1 Basics

MD5 and SHA-1 are cryptographic hash functions that map data to a fixed-length digest. They are fast and deterministic: the same message always yields the same digest, and even small changes produce very different outputs. While both are considered insecure for modern cryptographic security, they are still excellent for learning how integrity checks work.

## How To Run Locally

1. Open `index.html` in your browser.
2. Type a message, choose MD5 or SHA-1, and generate a digest.
3. Transmit the packet and verify integrity on the receiver side.

## Screenshots

- `screenshots/sender.png`
- `screenshots/transmission.png`
- `screenshots/receiver.png`

## Deploy With GitHub Pages

1. Upload this repository to GitHub.
2. Go to Settings.
3. Enable GitHub Pages.
4. Select the `main` branch.

## Project Structure

message-integrity-checker/
index.html
js/app.js
README.md
