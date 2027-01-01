# Test NESTRA on a real phone

A checklist for one person with one phone, in about ten minutes. Our automatic tests run in desktop browsers at phone sizes, 320 and 360 pixels wide, in Chromium and in Safari's engine. On January 1, 2027 a buyer completed the purchase with a real Varial wallet on Testnet, and the [transaction links](security.md#known-risks) are public. This checklist takes the purchase to a phone in your hand. Each run goes in [the table at the end](#results).

Use mobile data or Wi-Fi. Everything runs on Stellar Testnet with test USDC. No wallet, no install and no real money.

## Before you start

Write down the phone model, the system version and the browser. Keep a screenshot of each step marked **save**.

## 1. Read a finished order

| Do this | You should see |
|---|---|
| Open [the receipt of order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673) | **Test payment receipt** with five payments and a total of 243.36 USDC. **Save** |
| Tap **Copy public link** | **Link copied**. Paste it in a note to check it is the same address |
| Tap **How this is verified** | A page on GitHub opens in a new tab and explains the check. Go back to the receipt and check that no text is cut |

## 2. Buy as Mary without an account

| Do this | You should see |
|---|---|
| Open [the last spot](https://nestramarket.vercel.app/?lang=en#/last-spot) and tap **Try it without an account** | After a few seconds, **Deposit 20.00 USDC** can be tapped |
| Tap **Deposit 20.00 USDC**, then **See my order** and **Close the group order** | The final price is fixed |
| Tap **Get 5.32 USDC back** | 5.32 USDC return and the piece costs 14.68. **Save** |
| Tap **Play the shop and say it’s ready**, then **I picked it up** | Links under **Check it on Stellar**. Open **Payment to shop and workshop**. **Save** the explorer page |

[The same steps with every amount](test-guide.md#1-take-the-last-spot).

## 3. Pay the exact price

| Do this | You should see |
|---|---|
| Open [the fixed-price order](https://nestramarket.vercel.app/?lang=en#/exact) and tap **Deposit 14.6848 USDC** | The deposit is confirmed. Keep the tab open and the screen on for about three minutes |
| Tap **Confirm simulated pickup** | **All five payments verified. No change due.** **Save** |

The temporary accounts live only in the open tab. If the phone locks or the tab reloads, start the step again and note it.

## 4. Open an account with your fingerprint or face

| Do this | You should see |
|---|---|
| Open [the last spot](https://nestramarket.vercel.app/?lang=en#/last-spot) in a new tab. Your order from part 2 is still there, so tap **Start another order**. Then tap **Create your Stellar account with your fingerprint or face** | The phone asks for a fingerprint, a face or the screen lock |
| Approve it | The account exists and **Deposit 20.00 USDC** can be tapped. **Save** |
| Tap **Deposit 20.00 USDC** and approve when the phone asks | The deposit is confirmed |

If the button to create the account is not there, the browser cannot ask for a fingerprint or a face. Write down the browser and stop this part. If a message appears after you approve or cancel, copy it. That is a result too.

## 5. Look at every screen

Open [Cut](https://nestramarket.vercel.app/?lang=en#/cut), [Inspire](https://nestramarket.vercel.app/?lang=en#/inspire) and [the shared quote](https://nestramarket.vercel.app/?lang=en#/shared-quote), then switch the language to Spanish. On each one check four things.

- Nothing scrolls sideways.
- No text is cut and no button is hidden under another element.
- Every picture loads.
- Every button answers to one tap.

Turn the phone to landscape once, and try one screen on slow mobile data.

## Results

| Date | Phone and system | Browser | Parts 1 to 5 | What failed |
|---|---|---|---|---|
| First run goes here | | | | |
