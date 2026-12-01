# POC‑Persona

## Overview
A persona creation application for the Gulag DAO POC suite that allows users to register and create personas with triple wallet functionality.

## Authentication
- Implement Internet Identity authentication for secure user registration
- Users must authenticate before accessing persona creation features

## Core Functionality

### Persona Creation
- Allow authenticated users to create a new persona
- Capture the following persona metadata:
  - Lore Name (user-defined string input)
  - Participation Level (automatically set to "Raw Recruit")
  - Date Recruited (automatically captured on creation)

### Triple Wallet System
- Create three wallets for each persona:
  - Test ICP Wallet: Pre-loaded with starter test ICP balance
  - Payok Wallet: For internal coin transactions
  - Gulag Wallet: Pre-loaded with starter test balance for Gulag-specific transactions
- All three wallets must be registered with the existing POC ControllerUtility

### Data Integration
- Interface with the existing POC ControllerUtility to:
  - Register all three wallet instances (ICP, Payok, and Gulag wallets)
  - Store persona metadata persistently
- Ensure proper data exchange between persona records and ControllerUtility storage

### Confirmation Display
- Show a confirmation summary after successful persona creation including:
  - Assigned wallet IDs for all three wallets (Gulag, Payok, ICP)
  - Current balances for all three wallets
  - Complete persona data (Lore Name, Participation Level, Date Recruited)
- Display visual indicators confirming successful registration of all three wallets

## Backend Data Storage
- Store persona metadata (Lore Name, Participation Level, Date Recruited)
- Store wallet associations and IDs for each persona (including Gulag Wallet)
- Maintain links between Internet Identity principals and personas
- Interface with POC ControllerUtility for wallet registration and metadata persistence
- Extend Persona type to include gulagWallet field alongside existing wallet fields

## Design Requirements
- Apply Gulag DAO visual identity with dark metallic theme
- Use cyan and gold accent colors
- Implement responsive design using TailwindCSS
- Maintain consistency with existing Gulag DAO branding
- Display all three wallets with visual linking and registration success indicators

## Technical Notes
- Use mainnet-accurate Internet Computer registration and wallet logic
- Ensure production-ready wallet creation behavior for all three wallet types
- Implement proper error handling for wallet creation and registration failures
- App content language: English
