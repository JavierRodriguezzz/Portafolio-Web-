"""Genera los PDF del CV a partir de cv.html usando Edge/Chrome en modo headless.

- CV_Javier_Rodriguez_Morales.pdf  -> versión pública (sin teléfono), la que descarga el portafolio.
- ../../entregables/01_CV_Harvard_Rodriguez_Morales_Javier_Antonio.pdf -> versión para empresas (con teléfono).

Uso:  python generar_pdf.py
"""
import subprocess
import tempfile
from pathlib import Path

from pypdf import PdfReader

AQUI = Path(__file__).resolve().parent
TELEFONO = "| 462 595 3135 "
NAVEGADORES = [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
]


def imprimir(html: Path, pdf: Path) -> None:
    navegador = next(p for p in NAVEGADORES if p.exists())
    pdf.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [str(navegador), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
         f"--print-to-pdf={pdf}", html.as_uri()],
        check=True, capture_output=True, timeout=120,
    )
    paginas = len(PdfReader(pdf).pages)
    print(f"{pdf.name}: {paginas} página(s)")


def main() -> None:
    fuente = AQUI / "cv.html"
    imprimir(fuente, AQUI / "CV_Javier_Rodriguez_Morales.pdf")

    con_tel = fuente.read_text(encoding="utf-8").replace("<!--TEL-->", TELEFONO)
    with tempfile.TemporaryDirectory() as tmp:
        tmp_html = Path(tmp) / "cv_empresas.html"
        tmp_html.write_text(con_tel, encoding="utf-8")
        imprimir(tmp_html, AQUI.parent.parent / "entregables" / "01_CV_Harvard_Rodriguez_Morales_Javier_Antonio.pdf")


if __name__ == "__main__":
    main()
