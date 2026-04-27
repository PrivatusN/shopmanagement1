from docx import Document

doc = Document('shop_management_system_features.docx')
for para in doc.paragraphs:
    print(para.text)