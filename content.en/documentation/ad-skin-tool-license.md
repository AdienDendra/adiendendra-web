---
title: "AD Skin Tool: License Guide"
translationKey: "ad-skin-tool-license"
summary: "Start the trial, purchase and activate a licence, manage devices, and understand online validation and offline access."
description: "A guide to the AD Skin Tool License window, including the trial of 48 hours, checkout, activation, device deactivation, automatic validation, and offline access."
date: 2026-10-06T22:23:00+11:00
lastmod: 2026-12-13T21:10:32+11:00
tags: ["maya", "ad-skin-tool", "license", "documentation", "tutorial"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

This guide covers the **License** window, including the trial of 48 hours, purchasing and activating a licence, managing device activations, and offline access.

For installation and tool workflows, see the [AD Skin Tool Documentation & Tutorials](/en/documentation/ad-skin-tool-tutorial/). For pricing, compatibility, and downloads, visit the [AD Skin Tool product page](/en/3dtools/ad-skin-tool/).

## Open the License window

Open AD Skin Tool in Maya, then click **License** in the upper right corner. This window displays the licence status on the computer you are using, along with the options available for that status.

The trial does not start automatically when Maya, AD Skin Tool, or the **License** window is opened, including when you try to use a feature that requires a licence. The period of 48 hours only begins when you click **Start 48-Hour Trial**.

<!-- GIF suggestion: open-license-window.gif -->

## Start the trial

The AD Skin Tool trial provides full access to all features for 48 hours. To get started:

1. Make sure the computer is connected to the internet.
2. Open the **License** window.
3. Click **Start 48-Hour Trial**.
4. Wait for the status to change to **Trial active**.

The period of 48 hours is based on server time and continues even if Maya is closed or the computer is turned off. Deleting or resetting the licence data stored on the computer does not restart or extend the trial. The **License** window displays the trial end time in the computer's local time.

An internet connection is required to check the remaining trial time each time Maya is opened in a new session. Once validation succeeds, you can continue working offline within that session until the trial ends. Reopening AD Skin Tool or changing scenes within the same Maya session does not require another validation. If validation in a new session has not succeeded, connect the computer to the internet and use **Retry Now** if needed.

When the trial ends, the **License** window displays **Trial ended**. You need to activate a paid licence to use features that require a licence again.

<!-- GIF suggestion: start-trial.gif -->

## Buy a licence after the trial

You can purchase a licence by clicking **Buy License**, which opens the Freemius checkout page. All purchase transactions are handled by Freemius as the *Merchant of Record*.

If a launch promotion code is available in the **License** window, click **Have a promotional code?** at checkout and enter the code. The discount is displayed once the code has been applied successfully. You can review the taxes, total payment amount, and checkout terms before completing the purchase.

<!-- GIF suggestion: buy-license-checkout.gif -->

## Licence key

Once your purchase is complete, Freemius sends the AD Skin Tool licence key to the email address used at checkout. I recommend keeping the purchase confirmation email and invoice for your records.

If the email has not arrived after a few minutes:

1. Check the Spam, Junk, and Promotions folders.
2. Search for **AD Skin Tool** or **Freemius** in your email.
3. Check the inbox for the email address used at checkout.
4. If you still cannot find the email, contact me at [hello@adiendendra.com](mailto:hello@adiendendra.com) with the purchase email address and a brief description of the issue.

Your licence key is private and should not be displayed in screenshots, tutorial videos, or other public media.

## Activate a paid licence

An internet connection is required to activate a licence. Once the computer is connected:

1. Return to Maya and open the **License** window.
2. Copy the complete licence key from the Freemius purchase email or customer account.
3. Paste the key into the **License Key** field.
4. Click **Activate License**.
5. Wait for the status to change to **License active**.

Once activation succeeds, the **License** window displays:

> **License active**  
> Your license is active on this device.  
> All features are unlocked and ready to use.

Each Individual licence can be activated on up to **two personal devices**. If both slots are in use, deactivate a device you no longer use before activating another one.

<!-- GIF suggestion: activate-license.gif -->

## Understand automatic validation and offline access

The AD Skin Tool licence is perpetual. However, online validation is still required to confirm that the licence is active and registered to the device in use.

I use an interval of seven days for online licence validation. Once the next validation is due, AD Skin Tool checks the licence automatically when the tool is opened or a feature that requires a licence is used.

If an internet connection is not available during validation, you can still use all features offline for up to 30 days from the last successful activation or validation. In this situation, the **License** window displays **License active — Offline mode**, along with the end of the offline access period. Once the internet connection is available again, you can use **Retry Now** to validate the licence immediately.

If the computer cannot connect to the server before the offline access period ends, the **License** window displays **Connection required**. Connect the computer to the internet and validate the licence using **Retry Now** before using features that require a licence again.

The end of the offline access period does not mean that the licence has expired. Each successful validation refreshes offline access for up to 30 days.

## Deactivate This Device

If you want to move your licence to another computer, use **Deactivate This Device** to deactivate the licence on the computer you are currently using. You can also deactivate the licence before selling or reformatting the computer, or reinstalling its operating system.

1. Make sure the activated computer is connected to the internet.
2. Open the **License** window.
3. Click **Deactivate This Device**.
4. Review the confirmation dialog, then click **Deactivate**.

Successful deactivation frees one of the two device slots and removes the paid licence data stored on the computer. You can activate the same computer again using the same licence key.

Deactivation only applies to the computer you are currently using. It does not cancel your purchase, revoke the licence, or affect the licence on other computers. You can use the same licence key to activate another device. If the server cannot be reached, local licence data is retained so you can try deactivation again.

If your old computer is lost or no longer accessible, feel free to contact me at [hello@adiendendra.com](mailto:hello@adiendendra.com). There is no need to include your licence key.

<!-- GIF suggestion: deactivate-this-device.gif -->

## Other controls in the License window

| Control | Purpose |
|---|---|
| **Retry Now** | Retries trial or paid licence validation when available for the current licence status. Use this when your internet connection is available again or an issue on the computer has been resolved. |
| **Reset Local License Data** | Clears licence data stored on the computer when the data needs repair or there is an issue with the computer clock. Resetting does not free a device slot on the server or restart or extend the trial. Use this option when it is available in the **License** window. |
| **Buy License** | Opens the official checkout page in the default browser. |
| **Update** or **Upgrade** | Appears when an update or upgrade is available for the current installation. Opens the official AD Skin Tool page without automatically installing software or changing the current licence. |

## Common status messages

| Status | What it means and what to do |
|---|---|
| **Trial available** | The trial has not started. Connect the computer to the internet and click **Start 48-Hour Trial** when you are ready. |
| **Trial active** | All features are available until the trial ends. |
| **Trial ended** | The trial has ended. Activate a paid licence to use features that require a licence again. |
| **Online check required** | The trial requires online validation in a new Maya session. Connect the computer to the internet and use **Retry Now** if validation has not succeeded. |
| **License active** | The licence is active on this computer and all features are available. |
| **License active — Offline mode** | Online validation has not succeeded, but offline access remains valid. Reconnect to the internet before that period ends. |
| **Connection required** | The offline access period for the paid licence has ended. Connect the computer to the internet and click **Retry Now**. |
| **License not found** | Make sure you copied the complete licence key from the purchase email, then try again. |
| **Device inactive** | The licence is no longer active on this device. Activate it again if a device slot is available. |
| **License revoked** | The licence is no longer active. If you believe this is a mistake, please contact support. |
| **Temporarily unavailable** | The service cannot be reached. Check your internet connection and try again later. |
| **Computer clock needs attention** | Correct the computer's date, time, and time zone, then try online validation again. |
| **Local license data needs repair** | Use **Reset Local License Data** if available, then start the trial if still available or activate a licence. |
| **License checking unavailable** | Reinstall the official AD Skin Tool package. If the message still appears, contact support. |

If the device limit is reached during activation, deactivate a device you no longer use. Contact support if that device is no longer accessible.

## Licence support

If you encounter any issues with your AD Skin Tool licence, feel free to contact me at [hello@adiendendra.com](mailto:hello@adiendendra.com). To help with troubleshooting, please include the following information:

- Operating system and Maya version. Click **Tool Help**, then **Copy Diagnostics** to copy these details.
- The exact status title and message displayed in the **License** window.
- A brief description of what you were doing when the issue occurred.
- The purchase email address, if needed to locate the order.

Personal information such as licence keys, payment card details, and passwords is not required for troubleshooting. There is no need to send AD Skin Tool files either.
