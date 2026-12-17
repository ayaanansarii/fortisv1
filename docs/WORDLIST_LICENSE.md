# Wordlist Source and License

Fortis bundles the **EFF Large Wordlist** for Diceware passphrase generation.

- **Name**: EFF Large Wordlist (`eff_large_wordlist.txt` / `eff-large-wordlist.json`)
- **Author / Publisher**: Electronic Frontier Foundation (EFF)
- **Word Count**: 7,776 unique English words (5-dice rolls: `11111` through `66666`)
- **Bits per Word**: $\log_2(7776) \approx 12.925$ bits
- **Official Source**: https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases
- **Original File URL**: https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt
- **License**: Creative Commons Attribution 3.0 Unported (CC BY 3.0) — https://creativecommons.org/licenses/by/3.0/us/

The wordlist is bundled locally inside `src/assets/wordlists/` so passphrase generation works offline with zero external network requests.
