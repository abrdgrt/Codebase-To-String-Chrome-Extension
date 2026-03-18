# Chrome Web Store Privacy Compliance

## Single Purpose Description

```
Chill for 5 mins is a productivity extension that limits time spent on distracting websites. It tracks how long users spend on configurable sites (like YouTube, Twitter, Reddit) and displays a blocking overlay when the time limit expires. Users can complete a typing challenge to earn additional time. The extension helps users maintain focus by providing controlled break windows rather than complete blocking.
```

---

## Permission Justifications

### storage
```
Required to persist user settings (time limits, blocked sites, preferences) and track time spent on each website across browser sessions. All data is stored locally using chrome.storage.local API. No data is synced or transmitted externally.
```

### alarms
```
Used to periodically update the extension badge icon showing remaining time. The alarm triggers every 30 seconds to refresh the badge display. No alarms are used for user notifications or external communications.
```

### tabs
```
Required to detect when the user switches between tabs, which pauses/resumes the time tracking. The extension only tracks tab activation events to determine which site the user is currently viewing. Tab URLs are matched against the user's configured blocked sites list.
```

### activeTab
```
Used to access the current tab's URL when the user interacts with the extension popup. This allows the extension to display time remaining for the currently active site and offer quick-add functionality for unlisted sites.
```

### notifications
```
Reserved for optional future feature to notify users when their site timer is about to expire. Currently not actively used but included for planned functionality. No notifications are sent without explicit user opt-in.
```

### Host permission (<all_urls>)
```
Required for the content script to inject the blocking overlay on any website the user has configured as a "tracked site." The extension needs to run on all URLs because users can add any custom domain to their blocked sites list. The content script only activates on domains matching the user's whitelist configuration.
```

---

## Remote Code Usage

**Selection:** ☑️ No, I am not using Remote code

**Justification:**
```
All JavaScript code is bundled within the extension package. No external scripts, modules, or eval() statements are used. The extension operates entirely offline without fetching any remote resources.
```

---

## Data Usage

**What user data do you plan to collect?**

☐ Personally identifiable information - **NOT COLLECTED**
☐ Health information - **NOT COLLECTED**
☐ Financial and payment information - **NOT COLLECTED**
☐ Authentication information - **NOT COLLECTED**
☐ Personal communications - **NOT COLLECTED**
☐ Location - **NOT COLLECTED**
☐ Web history - **NOT COLLECTED** (only domain names for sites in user's whitelist are tracked, not browsing history)
☐ User activity - **NOT COLLECTED** (only tracks time on configured sites, no clicks/keystrokes logged)
☐ Website content - **NOT COLLECTED**

**✅ Check all three certifications:**
- ☑️ I do not sell or transfer user data to third parties
- ☑️ I do not use or transfer user data for unrelated purposes
- ☑️ I do not use or transfer user data for creditworthiness/lending

---

## Privacy Policy

Since this extension stores usage data locally (time spent on sites), you should provide a simple privacy policy. Here's a template:

```
PRIVACY POLICY FOR CHILL FOR 5 MINS

Last updated: January 2026

WHAT DATA WE COLLECT
This extension stores the following data locally on your device:
- User preferences (time limits, settings)
- List of tracked websites you configure
- Time spent on tracked websites

HOW DATA IS STORED
All data is stored locally using Chrome's storage API. No data is transmitted to external servers.

DATA SHARING
We do not collect, transmit, or share any user data with third parties.

CONTACT
For privacy questions, contact: [your email]
```

---

## Summary

| Field | Value |
|-------|-------|
| Single purpose | Time-limiting productivity extension |
| Remote code | No |
| User data collected | None (all local) |
| Third-party sharing | None |
| Privacy policy required | Yes (due to local storage of site usage) |
