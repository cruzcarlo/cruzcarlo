
Hi! For SmartPlant cloud and dashboard integration, we need to coordinate the ESP32 data format with Firebase.

Our Firebase database structure is:

- `smartplant/current`
- `smartplant/history`

Integration requirements:

1. Send the latest sensor readings to `smartplant/current` every 5 seconds using HTTP PUT.
2. Append historical readings to `smartplant/history` every 60 seconds using HTTP POST.
3. Both records must contain:
   - moisture (number)
   - pump (boolean)
   - error (boolean)
   - timestamp (Unix timestamp in milliseconds)
4. Please synchronize the ESP32 clock using NTP so the timestamps are accurate.
5. Please make sure the JSON field names match exactly.

Our dashboard is already connected to Firebase and supports these fields.

Please send me your current ESP32 code so we can check the integration.
