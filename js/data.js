const LESSONS = [
  {
    id: 1,
    title: `What is crypto?`,
    body: [
      `Crypto is digital money that lives on a blockchain: a shared public record of who owns what. Thousands of computers around the world keep identical copies, so no single bank or company controls it.`,
      `Bitcoin came first, in 2009. Today there are thousands of coins and tokens. Some act like digital cash, some power apps, and some are just hype.`,
      `The big idea: instead of trusting one company's database, you trust a network that anyone can check.`
    ],
    takeaway: `Crypto is value recorded on a public ledger that no single company owns.`
  },
  {
    id: 2,
    title: `Wallets and keys`,
    body: [
      `A crypto wallet does not store coins like a leather wallet stores cash. Your coins stay on the blockchain. The wallet stores the keys that prove they are yours and lets you send them.`,
      `Every wallet has a public address and a private key. The address is like your bank account number: you can share it so people can pay you. The private key is like your PIN and signature in one: whoever has it can spend your funds.`,
      `Custodial wallets, like most exchange accounts, are held for you by a company. Self-custody wallets are fully controlled by you, which means more freedom and more responsibility.`
    ],
    takeaway: `Share your address freely. Never share your private key.`
  },
  {
    id: 3,
    title: `Seed phrase safety`,
    body: [
      `When you create a self-custody wallet, it gives you a seed phrase, usually 12 or 24 random words. It is the master backup: with these words, anyone can rebuild your wallet and take everything in it.`,
      `Write it on paper, offline, and keep it somewhere safe. Never screenshot it, never save it in notes or cloud storage, and never type it into a website or send it in a message.`,
      `No real support team, exchange or wallet company will ever ask for your seed phrase. Anyone who does is a scammer. If you lose it and lose your device, there is no reset button.`
    ],
    takeaway: `Your seed phrase is the key to everything. Nobody legit will ever ask for it.`
  },
  {
    id: 4,
    title: `Gas fees`,
    body: [
      `Every time you send crypto or use a blockchain app, you pay a small network fee, often called gas. It pays the computers that process and record your transaction.`,
      `Fees change with the network and how busy it is. Some networks cost a few cents, while others can spike to several dollars or more when many people are using them.`,
      `Always check the fee before you confirm, send on the right network, and keep a little extra of the network's coin to pay fees. Sending to the wrong network can lose your funds for good.`
    ],
    takeaway: `Gas is the toll for using a blockchain. Check the fee and the network before you confirm.`
  },
  {
    id: 5,
    title: `Buying your first crypto`,
    body: [
      `The easiest way to buy your first crypto is through a regulated on-ramp: a service that lets you pay with a card or bank transfer and sends the crypto to your wallet. MoonPay is one example.`,
      `Expect an identity check. Regulated services must verify who you are, usually with an ID and a selfie. Expect fees too, and look at the total you will actually receive before you pay.`,
      `Start small. Double-check the wallet address and network, because crypto transfers can't be undone. Prices swing hard, so only use money you can afford to lose.`
    ],
    takeaway: `Use trusted platforms, read the final total, check the address, and start small.`
  }
];

const SCAMS = [
  {
    id: 1,
    from: `Wallet Support Team`,
    text: `Your wallet has been flagged for suspicious activity. Verify your 12-word recovery phrase within 1 hour at wallet-verify-support.com or your funds will be frozen.`,
    scam: true,
    why: `No real company asks for your recovery phrase, ever. The fake deadline is there to make you panic.`
  },
  {
    id: 2,
    from: `Your wallet app`,
    text: `Your transfer of 0.02 ETH was confirmed. Network fee: $1.40. You can view the details inside the app.`,
    scam: false,
    why: `It only informs you. There is no link to click, no urgency, and nothing is asked of you.`
  },
  {
    id: 3,
    from: `@GiveawayKing`,
    text: `Send 0.1 ETH to this address and get 1 ETH back instantly. Only the first 100 people. Go go go!`,
    scam: true,
    why: `Nobody doubles your crypto. This classic giveaway trick just keeps the coins you send.`
  },
  {
    id: 4,
    from: `Exchange security email`,
    text: `We noticed a login from a new device. If this was you, no action is needed. If it was not you, open the app yourself and change your password.`,
    scam: false,
    why: `It tells you to open the app yourself instead of clicking a link, and it asks for no secrets.`
  },
  {
    id: 5,
    from: `Friend (new account)`,
    text: `Bro I just made 8x on this new coin! Buy before it pumps, here is the link, hurry.`,
    scam: true,
    why: `A brand new account and pressure to buy fast usually mean a hacked friend or a pump-and-dump link.`
  },
  {
    id: 6,
    from: `Airdrop Portal`,
    text: `Congrats! You were picked for 500 free tokens. Connect your wallet and approve the transaction to claim.`,
    scam: true,
    why: `Surprise airdrops often trick you into approving permissions that let attackers drain your wallet.`
  },
  {
    id: 7,
    from: `Hardware wallet newsletter`,
    text: `A firmware update is available. Update only through our official app. We will never ask for your recovery phrase.`,
    scam: false,
    why: `It points you to the official app and even warns you about the exact scam to avoid.`
  },
  {
    id: 8,
    from: `Recruiter`,
    text: `Easy job: earn $300 a day buying crypto for our clients with your own account. Send a photo of your ID to start.`,
    scam: true,
    why: `This is a money-mule and identity theft setup. Real jobs do not ask you to move money through your own accounts.`
  }
];

const QUIZ = [
  {
    q: `Who should ever see your seed phrase?`,
    options: [`Wallet support, if they ask`, `Nobody but you`, `A friend you trust`, `Anyone with a verified badge`],
    answer: 1,
    why: `Your seed phrase controls everything. Nobody legitimate will ask for it.`
  },
  {
    q: `What is a public wallet address most like?`,
    options: [`Your PIN`, `Your bank account number`, `shared to get paid`, `Your seed phrase`, `Your ID card`],
    answer: 1,
    why: `You can share it to receive funds. Only the private key and seed phrase must stay secret.`
  },
  {
    q: `What is a gas fee?`,
    options: [`A tax paid to your wallet company`, `A fee paid to the network to process your transaction`, `A monthly subscription`, `A reward for the buyer`],
    answer: 1,
    why: `Gas pays the network for recording your transaction.`
  },
  {
    q: `A stranger DMs you: send 0.1 ETH and get 1 ETH back. What do you do?`,
    options: [`Send a small test amount`, `Ask friends if it works`, `Ignore, block and report`, `Send it fast before it ends`],
    answer: 2,
    why: `Doubling offers are scams. Even a small test amount is gone for good.`
  },
  {
    q: `Why do regulated platforms ask for your ID?`,
    options: [`Laws require them to verify customers`, `To post your name online`, `To raise the price`, `Because wallets need it`],
    answer: 0,
    why: `Identity checks, called KYC, are a legal requirement for regulated services.`
  },
  {
    q: `You lose your seed phrase and your phone. What now?`,
    options: [`Support can reset it`, `Email the blockchain`, `The funds are likely lost for good`, `Wait 24 hours`],
    answer: 2,
    why: `With self-custody there is no reset. That is why safe backups matter.`
  }
];