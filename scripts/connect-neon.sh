#!/bin/bash
# npm run neon   copies everything in the CMS from this computer into Neon. The link is read from the clipboard and is never shown or saved.
cd "$(dirname "$0")/.." || exit 1
echo
echo "1. In your browser, open Neon, click Connect, then copy the link."
read -rp "2. When it is copied, come back here and press Enter. " _
DATABASE_URL="$(pbpaste | grep -oE "postgres(ql)?://[^'\" ]+" | head -1)"; export DATABASE_URL
if [ -z "$DATABASE_URL" ]; then echo; echo "The link was not in the clipboard. Copy it in Neon, then run this again."; exit 1; fi
case "$DATABASE_URL" in *\**) echo; echo "The password in the link is hidden. In Neon click Show password, copy the link, then run this again."; exit 1;; esac
host="$(node -e 'process.stdout.write(new URL(process.env.DATABASE_URL).hostname)')" || exit 1
found() { node -e 'require("dns").lookup(process.argv[1], (error) => process.exit(error ? 1 : 0))' "$host"; }
if ! found; then
  echo; echo "Your internet router cannot find Neon. This Mac can ask Cloudflare and Google for addresses instead."
  echo "To undo it later: networksetup -setdnsservers Wi-Fi empty"
  read -rp "Change that now? Type y and press Enter: " answer
  [ "$answer" = "y" ] || { echo "Nothing was changed."; exit 1; }
  networksetup -setdnsservers Wi-Fi 1.1.1.1 8.8.8.8; sleep 3
  found || { echo "Neon still cannot be found. Try another network, such as a phone hotspot."; exit 1; }
fi
echo; echo "Copying..."
npm run -s db:migrate && npm run -s content:move || { echo; echo "It did not finish. Nothing on this computer was changed."; exit 1; }
echo; echo "Finished. Everything is in Neon."
