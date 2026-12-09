# Portfolio Capstone: Build, Deploy, and Explain

## Run Static Site Generation

1. Check node version: (only node >= 18 works)
```bash
node --version
```

2. Install eleventy:
```bash
npm install
```

3. Build:
```bash
npx @11ty/eleventy
```

4. Preview, then open:
```bash
npx @11ty/eleventy --serve
```
- Home: http://localhost:8080/
- About Me: http://localhost:8080/about/
- Experiences: http://localhost:8080/experience/
- Projects: http://localhost:8080/project/
- Contact Me: http://localhost:8080/contact/
- Facts: http://localhost:8080/fact/

5. More info @ [Eleventy](https://www.11ty.dev/docs/)