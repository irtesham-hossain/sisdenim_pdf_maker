Clothing catalogue maker

Turns garment photos into a buyer catalogue as a PDF or PowerPoint.

Run it on your computer:  python3 -m http.server 8000   then open http://localhost:8000
Host it: upload the whole repository to any static host. On Vercel choose no framework and no build command.
Change the presenter, company or contacts in js/config.js.

Third-party parts: U2-Net-p model (Apache 2.0), ONNX Runtime Web (MIT), jsPDF (MIT),
PptxGenJS (MIT), read-excel-file (MIT), Fashion-MNIST data used to train the rotation check (MIT), heic2any (MIT), Inter and Lora fonts (SIL OFL).
