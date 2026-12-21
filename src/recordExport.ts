type ExportData = {
  records: string[]
  values: string[]
  scores: number[][]
  life: number[]
  notes: string[]
  direction: string[]
  name: string
  woven: string
}

const paper = '#fbf8ee', ink = '#30251d', soft = '#6a5a4b', seal = '#913e31', green = '#183731', rule = '#cfc3ab'
const width = 1000
const sans = (size = 18) => `400 ${size}px "IBM Plex Sans KR", sans-serif`
const latin = (size = 28) => `700 ${size}px "Cormorant Garamond", Georgia, serif`
const title = (size = 48) => `800 ${size}px "Nanum Myeongjo", serif`
const blank = '비워 둠'
type Draw = (c: CanvasRenderingContext2D) => void

function card(data: ExportData, reverse: boolean) {
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Canvas unavailable')
  const queue: Draw[] = []
  function write(text: string, x: number, y: number, font = sans(), color = ink, align: CanvasTextAlign = 'left') {
    queue.push(ctx => {ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(text, x, y)})
  }
  function line(x: number, y: number, end: number, color = rule) {
    queue.push(ctx => {ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(end, y); ctx.stroke()})
  }
  function block(text: string, x: number, y: number, w: number, font = sans(), height = 27, align: CanvasTextAlign = 'left') {
    if (!c) return y
    c.font = font
    for (const paragraph of (text || blank).split('\n')) {
      let row = ''
      for (const glyph of paragraph) {
        if (row && c.measureText(row + glyph).width > w) {write(row.trimEnd(), x, y, font, soft, align); y += height; row = glyph.trimStart()}
        else row += glyph
      }
      write(row, x, y, font, soft, align); y += height
    }
    return y
  }
  let height = 700
  if (reverse) {
    write('Part 1 · 봉투 속 글', 500, 106, sans(23), seal, 'center')
    line(460, 127, 540)
    const y = block(data.name || blank, 500, 192, 810, title(), 63, 'center')
    height = Math.max(height, block(data.woven || blank, 500, y + 29, 725, sans(23), 37, 'center') + 95)
  } else {
    write('2026', 55, 134, latin(88))
    write('한 해의 앞뒤 · Part 2', 945, 117, sans(19), soft, 'right')
    line(55, 153, 945)
    const recordsBottom = Math.max(...['GOOD', 'BAD', 'LEARNT'].map((label,i) => {
      const x = 55 + i * 305
      write(label, x, 195, latin())
      const content = data.records.slice(i*3,i*3+3).filter(v => v.trim())
      return block(content.join('\n'), x, 230, 268)
    }))
    line(55, recordsBottom + 1, 945)
    const y = recordsBottom + 41
    write('VALUES', 55, y, latin())
    write('지금의 중요도', 72, y + 32, sans(16), soft)
    write('올해 쓴 시간과 에너지', 231, y + 32, sans(16), soft)
    queue.push(ctx => {ctx.fillStyle = seal; ctx.fillRect(56,y+21,9,9); ctx.fillStyle = green; ctx.fillRect(215,y+21,9,9)})
    data.values.forEach((v,i) => {
      const row = y + 65 + 26*i
      write(v, 55, row + 2, sans(17))
      queue.push(ctx => {
        ctx.fillStyle = '#eee6d3'; ctx.fillRect(140,row-10,336,5); ctx.fillRect(140,row-2,336,5)
        ctx.fillStyle = seal; ctx.fillRect(140,row-10,data.scores[0][i]*33.6,5)
        ctx.fillStyle = green; ctx.fillRect(140,row-2,data.scores[1][i]*33.6,5)
      })
    })
    write('LIFE', 530, y, latin())
    const yFor = (v: number) => y + 33 + (10-v)*10.5
    const xFor = (i: number) => 543 + i * 48
    for (const v of [0,5,10]) line(543,yFor(v),927)
    queue.push(ctx => {
      ctx.strokeStyle = seal; ctx.lineWidth = 2; ctx.beginPath()
      data.life.forEach((v,i) => i ? ctx.lineTo(xFor(i),yFor(v)) : ctx.moveTo(xFor(i),yFor(v)))
      ctx.stroke()
      data.life.forEach((v,i) => {
        ctx.fillStyle = seal; ctx.beginPath(); ctx.arc(xFor(i), yFor(v), 4.5, 0, 2*Math.PI); ctx.fill()
        if (data.notes[i]) {ctx.fillStyle = '#a48048'; ctx.beginPath(); ctx.moveTo(xFor(i), yFor(v)-15); ctx.lineTo(xFor(i)+4,yFor(v)-11); ctx.lineTo(xFor(i),yFor(v)-7); ctx.lineTo(xFor(i)-4,yFor(v)-11); ctx.fill()}
      })
      ctx.lineWidth = 1
    })
    data.life.forEach((_,i) => write(String((i+1)*10),xFor(i),y+158,latin(17),soft,'center'))
    const notes = data.notes.flatMap((n,i) => n.trim() ? [`${(i+1)*10}세 · ${n}`] : [])
    const notesBottom = block(notes.length ? notes.join('\n') : '메모 · 비워 둠',530,y+196,410)
    const next = Math.max(notesBottom, y + 320) + 22
    line(55,next,945)
    write('2027',55,next+58,latin(50))
    const end = Math.max(...['GOAL','HOW','THEN','SO'].map((label,i) => {
      const x = 55+i*227
      write(label,x,next+97,latin(24))
      return block(data.direction[i],x,next+127,210)
    }))
    height = Math.max(height, end + 42)
  }
  const scale = Math.min(1.6, 16000 / Math.max(width,height))
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  c.scale(scale,scale)
  c.fillStyle = paper
  c.fillRect(0,0,width,height)
  c.strokeStyle = rule
  c.strokeRect(19,19,width-38,height-38)
  c.strokeStyle = '#b59356'
  for (const [x,y,sx,sy] of [[27,27,1,1],[width-27,27,-1,1],[27,height-27,1,-1],[width-27,height-27,-1,-1]]) {
    c.beginPath(); c.moveTo(x+30*sx,y); c.lineTo(x,y); c.lineTo(x,y+30*sy); c.stroke()
  }
  queue.forEach(draw => draw(c))
  return canvas
}

function encodeImage(canvas: HTMLCanvasElement, format: string): Promise<Blob> {
  return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encode failed')), format, 0.94))
}

async function pdfFromCards(cards: HTMLCanvasElement[]) {
  const images = await Promise.all(cards.map(async canvas => new Uint8Array(await (await encodeImage(canvas,'image/jpeg')).arrayBuffer())))
  const chunks: BlobPart[] = []
  const offsets: number[] = [0]
  let length = 0
  const write = (text: string) => {chunks.push(text); length += text.length}
  const object = (id: number) => {offsets[id] = length; write(`${id} 0 obj\n`)}
  const end = '\nendobj\n'
  write('%PDF-1.4\n')
  object(1); write('<< /Type /Catalog /Pages 2 0 R >>' + end)
  object(2); write(`<< /Type /Pages /Count ${cards.length} /Kids [${cards.map((_,i) => `${3+i*3} 0 R`).join(' ')}] >>${end}`)
  cards.forEach((canvas,i) => {
    const id = 3+i*3
    const w = 595, h = Math.min(14400,+(595*canvas.height/canvas.width).toFixed(3))
    object(id); write(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>${end}`)
    object(id+1); write(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${images[i].byteLength} >>\nstream\n`)
    chunks.push(images[i].slice().buffer); length += images[i].byteLength
    write(`\nendstream${end}`)
    const stream = `q ${w} 0 0 ${h} 0 0 cm /Im Do Q\n`
    object(id+2); write(`<< /Length ${stream.length} >>\nstream\n${stream}endstream${end}`)
  })
  const xref = length
  write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`)
  for (const offset of offsets.slice(1)) write(`${String(offset).padStart(10,'0')} 00000 n \n`)
  write(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(chunks,{type:'application/pdf'})
}

export async function downloadRecord(data: ExportData, format: 'png' | 'pdf', privateCopy: boolean) {
  await document.fonts.ready
  const cards = [card(data,false)]
  if (format === 'pdf' && privateCopy) cards.push(card(data,true))
  const blob = format === 'png' ? await encodeImage(cards[0],'image/png') : await pdfFromCards(cards)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `한 해의 앞뒤 2026 - ${privateCopy ? '개인 소장용 양면' : '공유용 앞면'}.${format}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
