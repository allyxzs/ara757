#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): a prancheta do
arquiteto — folha com a planta baixa da casa-API, régua e esquadro;
o GIF desenha as paredes e carimba a nota."""
from PIL import Image, ImageDraw, ImageFont
import os

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 820, 460
COMODOS = [
    (80, 140, 330, 250, "/produtos", "GET listarProdutos", False),
    (330, 140, 500, 250, "/produtos/{id}", "GET listarProdutos", True),
    (500, 140, 660, 212, "/pedidos", "POST criarPedido", False),
    (500, 212, 660, 300, "/cupons/{codigo}", "GET consultarCupom", True),
    (80, 250, 330, 340, "/relatorios/vendas", "GET (sem operationId)", False),
]


def fonte(tam, negrito=False):
    nomes = ["/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if negrito
             else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for n in nomes:
        if os.path.exists(n):
            return ImageFont.truetype(n, tam)
    return ImageFont.load_default()


def cena(quadro=0):
    img = Image.new("RGB", (W, H), (110, 82, 51))
    d = ImageDraw.Draw(img)
    # tampo da prancheta e folha
    d.rounded_rectangle([26, 18, 794, 442], 12, fill=(138, 107, 69),
                        outline=(74, 53, 32), width=4)
    d.rectangle([52, 40, 768, 420], fill=(253, 246, 227),
                outline=(93, 70, 48), width=2)
    for x in range(72, 768, 20):
        d.line([(x, 40), (x, 420)], fill=(238, 226, 198))
    for y in range(60, 420, 20):
        d.line([(52, y), (768, y)], fill=(238, 226, 198))
    d.text((80, 72), "ARA 757 · OpenAPI Studio", font=fonte(29, True),
           fill=(61, 44, 28), anchor="lm")
    d.text((80, 104), "planta de Loja Exemplo v1.2.0 · 5 paths · 5 operações · 5 schemas",
           font=fonte(14), fill=(122, 92, 56), anchor="lm")
    # cômodos aparecem um a um no GIF
    visiveis = min(len(COMODOS), 1 + quadro // 2)
    for i, (x1, y1, x2, y2, caminho, op, erro) in enumerate(COMODOS):
        if i >= visiveis and quadro < 12:
            continue
        parede = (179, 57, 46) if erro else (61, 44, 28)
        d.rectangle([x1, y1, x2, y2], outline=parede, width=6)
        d.rectangle([x1 + 7, y1 + 7, x2 - 7, y2 - 7], outline=parede, width=1)
        # vão da porta + arco
        d.rectangle([x2 - 52, y2 - 5, x2 - 14, y2 + 5], fill=(253, 246, 227))
        d.arc([x2 - 52, y2 - 38, x2 - 14, y2], 270, 360, fill=(122, 92, 56), width=2)
        d.text((x1 + 14, y1 + 24), caminho, font=fonte(15, True),
               fill=(61, 44, 28), anchor="lm")
        d.text((x1 + 14, y1 + 48), op, font=fonte(12), fill=(122, 92, 56),
               anchor="lm")
        if erro:
            d.ellipse([x2 - 30, y1 + 8, x2 - 8, y1 + 30], fill=(179, 57, 46))
            d.text((x2 - 19, y1 + 19), "!", font=fonte(13, True),
                   fill=(253, 246, 227), anchor="mm")
    # esquadro
    d.polygon([(688, 330), (748, 330), (688, 270)], outline=(51, 86, 110), width=4)
    d.polygon([(702, 316), (724, 316), (702, 294)], outline=(51, 86, 110), width=2)
    # régua
    d.rectangle([80, 362, 500, 386], fill=(232, 213, 168), outline=(169, 124, 63), width=2)
    for i in range(21):
        x = 90 + i * 20
        d.line([(x, 362), (x, 376 if i % 5 == 0 else 370)], fill=(122, 92, 56), width=2)
    # carimbo da nota no fim do GIF
    if quadro >= 9:
        d.rounded_rectangle([560, 352, 712, 402], 6, outline=(51, 86, 110), width=3)
        d.text((636, 377), "NOTA 52/100", font=fonte(19, True),
               fill=(51, 86, 110), anchor="mm")
    d.text((80, 406), "escala 1:50 · parede vermelha = operação com erro",
           font=fonte(13), fill=(122, 92, 56), anchor="lm")
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(quadro=99).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(q) for q in range(14)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=200, loop=0)
    print("print.png e demo.gif gerados")


if __name__ == "__main__":
    main()
