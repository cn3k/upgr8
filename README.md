# upgr8

a shell upgrade and file transfer cheatsheet, inspired by [GTFOBins](https://gtfobins.org/).

pick what you have on the target, enter your IP and port, and get the corresponding command back.

supports: shell upgrades, reverse shells, bind shells, file uploads, file downloads, port forwarding, pivoting, listeners, and encrypted shells for both Linux and Windows targets

![img]("preview/upgr8.png")

## Disclaimer

[!] This project is intended for educational purposes and authorized security testing only. Only use it on systems you own or have explicit permission to test.


## Stack

- React 18 + Vite
- JavaScript (JSX, no TypeScript)
- Tailwind CSS
- JSON-based command database (`src/data/*.json`)

Everything runs client-side. No accounts, no backend, and no server-side state. Your configuration stays in your browser.

## Development

```bash
git clone https://github.com/cn3k/upgr8.git
cd upgr8
npm install
npm run dev
```

## Adding commands

command definitions live in `src/data/*.json`.

## License

[MIT](LICENSE)

