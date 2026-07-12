from pypdf import PdfReader
from pdf2image import convert_from_path
import pytesseract

# Path to Poppler binaries (required for OCR)
POPPLER_PATH = r"C:\poppler\poppler-26.02.0\Library\bin"


def extract_text_from_pdf(pdf_path):

    reader = PdfReader(pdf_path)

    text = ""

    for page in reader.pages:
        page_text = page.extract_text()

        if page_text:
            text += page_text + "\n"

    return text


def extract_text_with_ocr(pdf_path):

    images = convert_from_path(
        pdf_path,
        poppler_path=POPPLER_PATH
    )

    text = ""

    for image in images:
        text += pytesseract.image_to_string(image)

    return text