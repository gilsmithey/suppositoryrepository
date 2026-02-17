#!/usr/bin/env bash
# kiosk.sh — Launch Chromium in fullscreen kiosk mode for the Feedback Wall.
#
# Install:
#   1. Copy to /home/pi/kiosk.sh and chmod +x
#   2. Add to LXDE autostart:
#      echo "@bash /home/pi/kiosk.sh" >> /etc/xdg/lxsession/LXDE-pi/autostart
#
# Or add to ~/.config/lxsession/LXDE-pi/autostart for per-user setup.

# Disable screen blanking / screensaver / DPMS
xset s off
xset s noblank
xset -dpms

# Hide the mouse cursor after 5 seconds of inactivity
unclutter -idle 5 -root &

# Wait for the Flask server to be ready
echo "Waiting for feedback-wall service..."
for i in $(seq 1 30); do
    if curl -s http://localhost:5000 > /dev/null 2>&1; then
        break
    fi
    sleep 2
done

# Launch Chromium in kiosk mode
chromium-browser \
    --noerrdialogs \
    --disable-infobars \
    --kiosk \
    --incognito \
    --disable-translate \
    --no-first-run \
    --fast \
    --fast-start \
    --disable-features=TranslateUI \
    http://localhost:5000
