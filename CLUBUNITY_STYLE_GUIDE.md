# ClubUnity Style Guide

Last updated: 2026-08-07

## Color Tokens

- `--cu-navy`: `#1B2138`
- `--cu-navy-deep`: `#0F1425`
- `--cu-charcoal`: `#3A3F4B`
- `--cu-card`: `#FFFFFF`
- `--cu-accent`: `#6C6FA8`
- `--cu-placeholder`: `#A0A0A0`
- `--cu-input-border`: `#E0E0E0`
- `--cu-label`: `#1B2138`
- `--cu-footer`: `rgba(255,255,255,0.6)`

## Typography

- Primary font family: `Poppins` (fallback to `Inter` and system sans)
- Logo text: bold, uppercase, letter spacing
- Labels: 14px, semi-bold
- Input/body text: 15px regular
- Primary button text: 16px semi-bold
- Footer text: 12px low-opacity white

## Core Component Classes

Defined in [src/index.css](src/index.css):

- `.cu-topbar`: signed-in top area background
- `.cu-card`: white elevated card (`24px` radius)
- `.cu-input`: standard input height (`50px`) and radius (`12px`)
- `.cu-label`: field label style
- `.cu-link`: accent/link color
- `.cu-primary-button`: navy gradient primary button

## Usage Notes

- Keep signed-in shell backgrounds on charcoal (`#3A3F4B`) and header bars on navy (`#1B2138`).
- Use white cards for primary content blocks.
- Use accent color only for links/secondary highlights.
- Prefer rounded components (inputs/buttons/cards) with generous vertical spacing.
