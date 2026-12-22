// Starter tekstlæseren med de danske sprogdata fra ocr-dansk.js i stedet for at hente dem fra nettet
importScripts('ocr-dansk.js');
{const f=self.fetch.bind(self);self.fetch=(u,o)=>/traineddata/.test(String(u?.url||u))?Promise.resolve(new Response(Uint8Array.from(atob(self.OCR_DANSK),c=>c.charCodeAt(0)))):f(u,o)}
importScripts('ocr-worker.js');
