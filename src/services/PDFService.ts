import { PDFDocument, PDFImage, PDFPage, rgb } from 'pdf-lib'

export interface PDFModificationConfig {
  logoPositions: Array<{
    x: number
    y: number
    width: number
    height: number
    scale: number
  }>
  textPositions: Array<{
    x: number
    y: number
    fontSize: number
    field: 'phone' | 'website'
  }>
}

export class PDFService {
  private templateDoc: PDFDocument | null = null

  async loadTemplate(file: File): Promise<void> {
    const arrayBuffer = await file.arrayBuffer()
    this.templateDoc = await PDFDocument.load(arrayBuffer)
  }

  async modifyPDF(
    logoFile: File | null,
    phoneNumber: string,
    website: string,
    config: PDFModificationConfig
  ): Promise<Uint8Array> {
    if (!this.templateDoc) {
      throw new Error('Template not loaded')
    }

    const modifiedDoc = await PDFDocument.create()
    const pages = await modifiedDoc.copyPages(this.templateDoc, this.templateDoc.getPageIndices())
    
    pages.forEach(page => {
      modifiedDoc.addPage(page)
    })

    // Replace logos
    if (logoFile) {
      await this.replaceLogos(modifiedDoc, logoFile, config.logoPositions)
    }

    // Replace text
    this.replaceText(modifiedDoc, phoneNumber, website, config.textPositions)

    return await modifiedDoc.save()
  }

  private async replaceLogos(
    doc: PDFDocument,
    logoFile: File,
    positions: Array<{ x: number; y: number; width: number; height: number; scale: number }>
  ): Promise<void> {
    const logoArrayBuffer = await logoFile.arrayBuffer()
    let logoImage: PDFImage

    // Determine image format and embed accordingly
    if (logoFile.type === 'image/png') {
      logoImage = await doc.embedPng(logoArrayBuffer)
    } else if (logoFile.type === 'image/jpeg' || logoFile.type === 'image/jpg') {
      logoImage = await doc.embedJpg(logoArrayBuffer)
    } else {
      throw new Error('Unsupported image format. Please use PNG or JPEG.')
    }

    const pages = doc.getPages()
    
    positions.forEach(pos => {
      pages.forEach(page => {
        const scaledWidth = pos.width * pos.scale
        const scaledHeight = pos.height * pos.scale
        
        page.drawImage(logoImage, {
          x: pos.x,
          y: pos.y,
          width: scaledWidth,
          height: scaledHeight,
        })
      })
    })
  }

  private replaceText(
    doc: PDFDocument,
    phoneNumber: string,
    website: string,
    positions: Array<{ x: number; y: number; fontSize: number; field: 'phone' | 'website' }>
  ): void {
    const pages = doc.getPages()
    
    positions.forEach(pos => {
      const text = pos.field === 'phone' ? phoneNumber : website
      
      pages.forEach(page => {
        page.drawText(text, {
          x: pos.x,
          y: pos.y,
          size: pos.fontSize,
          color: rgb(0, 0, 0),
        })
      })
    })
  }

  // Helper method to create a sample configuration
  createSampleConfig(): PDFModificationConfig {
    return {
      logoPositions: [
        { x: 50, y: 700, width: 100, height: 50, scale: 1.0 },
        { x: 200, y: 700, width: 80, height: 40, scale: 0.8 },
        { x: 350, y: 700, width: 60, height: 30, scale: 0.6 },
      ],
      textPositions: [
        { x: 50, y: 600, fontSize: 12, field: 'phone' },
        { x: 50, y: 580, fontSize: 12, field: 'website' },
      ]
    }
  }
}
