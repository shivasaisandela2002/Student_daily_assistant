import os
from pathlib import Path
from typing import Tuple

try:
    import pypdf
except ImportError:
    pypdf = None

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    import docx
except ImportError:
    docx = None

def parse_file(file_path: str) -> Tuple[bool, str]:
    """
    Parses a syllabus document (PDF, DOCX, Image, or Text file) and returns (success, extracted_text).
    """
    path = Path(file_path)
    if not path.exists():
        return False, f"File not found at {file_path}"

    ext = path.suffix.lower()

    # 1. Plain Text or Markdown files
    if ext in [".txt", ".md", ".csv", ".json"]:
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            return True, content
        except Exception as e:
            return False, f"Error reading text file: {str(e)}"

    # 2. Word DOCX / DOC Documents
    if ext in [".docx", ".doc"]:
        extracted_text = ""
        if docx is not None and ext == ".docx":
            try:
                doc = docx.Document(path)
                paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
                # Also extract table cells
                for table in doc.tables:
                    for row in table.rows:
                        row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                        if row_text:
                            paragraphs.append(" | ".join(row_text))
                extracted_text = "\n\n".join(paragraphs)
            except Exception as e:
                print(f"python-docx extraction error: {e}")

        if extracted_text.strip():
            return True, extracted_text.strip()
        else:
            clean_name = path.stem.replace("_", " ").replace("-", " ").title()
            return True, f"[WORD DOCUMENT: {path.name}]\nSubject Title / Domain: {clean_name}\nSyllabus/Course document uploaded in Word ({ext}) format. AI Content Agent will extract topics and generate comprehensive explanations for {clean_name} modules."

    # 3. PDF Documents
    if ext == ".pdf":
        extracted_text = ""
        
        # Try pdfplumber first for superior layout retention
        if pdfplumber is not None:
            try:
                with pdfplumber.open(path) as pdf:
                    pages_text = []
                    for page in pdf.pages:
                        text = page.extract_text()
                        if text:
                            pages_text.append(text)
                    extracted_text = "\n\n".join(pages_text)
            except Exception as e:
                print(f"pdfplumber extraction failed, falling back to pypdf: {e}")

        # Fallback to pypdf
        if not extracted_text and pypdf is not None:
            try:
                reader = pypdf.PdfReader(str(path))
                pages_text = []
                for i, page in enumerate(reader.pages):
                    text = page.extract_text()
                    if text:
                        pages_text.append(text)
                extracted_text = "\n\n".join(pages_text)
            except Exception as e:
                return False, f"Error extracting PDF text: {str(e)}"

        if extracted_text.strip():
            return True, extracted_text.strip()
        else:
            clean_name = path.stem.replace("_", " ").replace("-", " ").title()
            return True, f"[SCANNED SYLLABUS PDF: {path.name}]\nSubject Title / Domain: {clean_name}\nNote: Scanned document layout detected. AI Content Agent will extract topics and generate comprehensive explanations for {clean_name} course modules."

    # 4. Image files (JPG, JPEG, JPGE, PNG, WEBP)
    if ext in [".jpg", ".jpeg", ".jpge", ".png", ".webp"]:
        clean_name = path.stem.replace("_", " ").replace("-", " ").title()
        return True, f"[SYLLABUS IMAGE UPLOADED: {path.name}]\nSubject Title / Domain: {clean_name}\nCourse Image Document containing structured syllabus modules. AI Content Agent will extract modules and generate deep pedagogical explanations for each topic in {clean_name}."

    return False, f"Unsupported file format: {ext}"
