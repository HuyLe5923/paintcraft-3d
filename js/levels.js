// ============================================================================
// LEVELS.JS - Bo 8 man choi tang dan do kho + Che do Sandbox tu ve bien
// Tat ca duong bien man choi deu duoc sinh 100% bang:
//   - Bresenham ve doan thang (bai2 & bai3)
//   - Midpoint ve duong tron & Ellipse (bai5 & bai3)
// Ma mau: 2=Do, 3=Xanh la, 4=Xanh duong, 5=Vang, 6=Tim
// ============================================================================

import { CELL_BOUNDARY } from './config.js';
import {
    drawCircleMidpoint,
    drawEllipseMidpoint,
    drawLineBresenham,
    drawRectBoundary,
} from './algorithms.js';

// Each polygon closes back to its first vertex. Curves use [cx, cy, rx, ry?].
function picture(id, polygons, curves, targetSeeds) {
    return { id, isSandbox: false, targetSeeds, drawBoundaries(grid, w, h) {
        drawRectBoundary(grid, w, h, 2, 2, w - 3, h - 3, CELL_BOUNDARY);
        for (const points of polygons) {
            points.forEach((point, i) => drawLineBresenham(grid, w, h, ...point,
                ...points[(i + 1) % points.length], CELL_BOUNDARY));
        }
        for (const curve of curves) {
            const draw = curve.length === 3 ? drawCircleMidpoint : drawEllipseMidpoint;
            draw(grid, w, h, ...curve, CELL_BOUNDARY);
        }
    }};
}

export const LEVELS = [
    // ==================== MAN 1: GIAO HINH HOC SACH SE (BAI 3) ====================
    // Bo cuc moi: Hinh tron + Chu nhat + Tam giac giao nhau tao dung 7 vung lon (207..2659 px)
    // Khong con bat ky manh vun nho nao kho ngam ban!
    {
        id: 1,
        isSandbox: false,
        drawBoundaries(grid, w, h) {
            drawRectBoundary(grid, w, h, 2, 2, w - 3, h - 3, CELL_BOUNDARY);
            // Hinh tron lon ben trai-tren
            drawCircleMidpoint(grid, w, h, 56, 48, 30, CELL_BOUNDARY);
            // Hinh chu nhat lon ben phai-duoi (goc tren-trai dat dung tam hinh tron)
            drawRectBoundary(grid, w, h, 56, 48, 134, 102, CELL_BOUNDARY);
            // Tam giac duoi-trai (dinh dat dung tam hinh tron (56,48) -> chia 7 vung cuc dep)
            drawLineBresenham(grid, w, h, 24, 102, 94, 102, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 94, 102, 56, 48, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 56, 48, 24, 102, CELL_BOUNDARY);
        },
        targetSeeds: [
            [52, 41, 2],  // Hinh tron lon phia tren-trai (1794 px) -> Do
            [73, 57, 5],  // Giao Hinh tron + Chu nhat (391 px) -> Vang
            [108, 75, 4], // Hinh chu nhat lon ben phai (2659 px) -> Xanh duong
            [51, 67, 6],  // Giao Hinh tron + Tam giac ben trai (207 px) -> Tim
            [62, 67, 3],  // Giao ca 3 hinh o giua (241 px) -> Xanh la
            [71, 90, 2],  // Giao Tam giac + Chu nhat phia duoi (696 px) -> Do
            [43, 90, 5],  // Goc tam giac duoi-trai (574 px) -> Vang
        ],
    },

    // ==================== MAN 2: NGOI NHA & MAT TROI ====================
    {
        id: 2,
        isSandbox: false,
        drawBoundaries(grid, w, h) {
            // Khung ngoai + duong chan troi (mat co)
            drawRectBoundary(grid, w, h, 2, 2, w - 3, h - 3, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 2, 96, w - 3, 96, CELL_BOUNDARY);

            // Than nha
            drawRectBoundary(grid, w, h, 42, 54, 108, 96, CELL_BOUNDARY);

            // Mai nha tam giac
            drawLineBresenham(grid, w, h, 34, 54, 116, 54, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 34, 54, 75, 24, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 116, 54, 75, 24, CELL_BOUNDARY);

            // Cua chinh & 2 cua so
            drawRectBoundary(grid, w, h, 68, 72, 82, 96, CELL_BOUNDARY);
            drawRectBoundary(grid, w, h, 49, 64, 62, 77, CELL_BOUNDARY);
            drawRectBoundary(grid, w, h, 88, 64, 101, 77, CELL_BOUNDARY);

            // Mat troi (Midpoint Circle) & Dam may (Midpoint Ellipse)
            drawCircleMidpoint(grid, w, h, 132, 26, 13, CELL_BOUNDARY);
            drawEllipseMidpoint(grid, w, h, 30, 24, 16, 8, CELL_BOUNDARY);
        },
        targetSeeds: [
            [18, 108, 3], // Mat co xanh -> Xanh la
            [75, 42, 2],  // Mai nha -> Do
            [75, 62, 5],  // Than nha -> Vang
            [75, 84, 6],  // Cua chinh -> Tim
            [55, 70, 4],  // Cua so trai -> Xanh duong
            [94, 70, 4],  // Cua so phai -> Xanh duong
            [132, 26, 5], // Mat troi -> Vang
            [30, 24, 4],  // Dam may -> Xanh duong (de noi bat tren nen troi trang)
        ],
    },

    // ==================== MAN 3: KHUON MAT CREEPER (MINECRAFT) ====================
    {
        id: 3,
        isSandbox: false,
        drawBoundaries(grid, w, h) {
            drawRectBoundary(grid, w, h, 2, 2, w - 3, h - 3, CELL_BOUNDARY);

            // Dau Creeper hinh vuong trung tam (88x88)
            drawRectBoundary(grid, w, h, 36, 16, 124, 104, CELL_BOUNDARY);

            // 2 Mat vuong
            drawRectBoundary(grid, w, h, 49, 32, 69, 52, CELL_BOUNDARY);
            drawRectBoundary(grid, w, h, 91, 32, 111, 52, CELL_BOUNDARY);

            // Mui & Mieng hinh chu T nguoc dac trung Creeper (1 da giac khep kin)
            drawLineBresenham(grid, w, h, 69, 52, 91, 52, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 91, 52, 91, 64, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 91, 64, 101, 64, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 101, 64, 101, 94, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 101, 94, 89, 94, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 89, 94, 89, 82, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 89, 82, 71, 82, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 71, 82, 71, 94, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 71, 94, 59, 94, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 59, 94, 59, 64, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 59, 64, 69, 64, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 69, 64, 69, 52, CELL_BOUNDARY);

            // 2 khoi trang tri 2 ben cho sinh dong
            drawRectBoundary(grid, w, h, 10, 44, 28, 76, CELL_BOUNDARY);
            drawRectBoundary(grid, w, h, 132, 44, 150, 76, CELL_BOUNDARY);
        },
        targetSeeds: [
            [80, 24, 3],  // Nen dau Creeper -> Xanh la
            [59, 42, 6],  // Mat trai -> Tim
            [101, 42, 6], // Mat phai -> Tim
            [80, 70, 2],  // Mui & Mieng -> Do
            [19, 60, 5],  // Khoi trang tri trai -> Vang
            [141, 60, 4], // Khoi trang tri phai -> Xanh duong
        ],
    },

    // ==================== MAN 4: TRANH KINH MAU (THU THACH) ====================
    {
        id: 4,
        isSandbox: false,
        drawBoundaries(grid, w, h) {
            drawRectBoundary(grid, w, h, 2, 2, w - 3, h - 3, CELL_BOUNDARY);

            // Khung trung tam
            drawRectBoundary(grid, w, h, 24, 12, 136, 108, CELL_BOUNDARY);

            // Hinh thoi noi tiep trong khung
            drawLineBresenham(grid, w, h, 80, 12, 136, 60, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 136, 60, 80, 108, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 80, 108, 24, 60, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 24, 60, 80, 12, CELL_BOUNDARY);

            // 2 duong chia ngang/doc qua tam (chia hinh thoi thanh 4 goc)
            drawLineBresenham(grid, w, h, 80, 12, 80, 108, CELL_BOUNDARY);
            drawLineBresenham(grid, w, h, 24, 60, 136, 60, CELL_BOUNDARY);

            // Ellipse + Vong tron tam (Midpoint)
            drawEllipseMidpoint(grid, w, h, 80, 60, 32, 22, CELL_BOUNDARY);
            drawCircleMidpoint(grid, w, h, 80, 60, 11, CELL_BOUNDARY);
        },
        targetSeeds: [
            // 2 truc ngang/doc di qua tam (80,60) chia vong tron tam thanh 4 goc ro rang:
            [74, 54, 5],  // Tam tron goc tren-trai -> Vang
            [86, 54, 5],  // Tam tron goc tren-phai -> Vang
            [74, 66, 5],  // Tam tron goc duoi-trai -> Vang
            [86, 66, 5],  // Tam tron goc duoi-phai -> Vang
            [62, 50, 2],  // Vanh ellipse tren-trai -> Do
            [98, 50, 4],  // Vanh ellipse tren-phai -> Xanh duong
            [62, 70, 4],  // Vanh ellipse duoi-trai -> Xanh duong
            [98, 70, 2],  // Vanh ellipse duoi-phai -> Do
            [36, 22, 6],  // Goc tam giac ngoai tren-trai -> Tim
            [124, 22, 3], // Goc tam giac ngoai tren-phai -> Xanh la
            [36, 98, 3],  // Goc tam giac ngoai duoi-trai -> Xanh la
            [124, 98, 6], // Goc tam giac ngoai duoi-phai -> Tim
        ],
    },

    // ==================== MAN 5: CHE DO SANDBOX TU VE BIEN ====================
    {
        id: 5,
        isSandbox: true,
        drawBoundaries(grid, w, h) {
            // Chi ve vien khung bao ngoai, ben trong trong tron de nguoi choi tu sang tao
            drawRectBoundary(grid, w, h, 2, 2, w - 3, h - 3, CELL_BOUNDARY);
        },
        targetSeeds: [],
    },
    // Rocket
    picture(6, [
        [[61,40],[80,10],[99,40]], [[61,40],[99,40],[99,84],[61,84]],
        [[61,59],[38,90],[61,84]], [[99,59],[122,90],[99,84]],
        [[67,84],[80,110],[93,84]],
    ], [[80,60,12],[24,28,9],[134,46,13]],
    [[80,25,2],[69,46,4],[80,60,5],[54,77,2],[106,77,2],[80,93,5],[24,28,3],[134,46,6]]),
    // Sailing boat
    picture(7, [
        [[18,79],[142,79],[118,102],[42,102]],
        [[76,12],[76,74],[22,74]], [[82,28],[133,74],[82,74]],
        [[82,10],[110,17],[82,24]],
    ], [[129,23,13],[56,90,6],[80,90,6],[104,90,6]],
    [[80,82,6],[60,58,2],[97,59,3],[91,17,4],[129,23,5],[56,90,5],[80,90,5],[104,90,5]]),
    // Butterfly
    picture(8, [[[76,36],[60,12],[65,12]],[[84,36],[100,12],[95,12]]],
        [[80,61,9,36],[44,40,26,25],[116,40,26,25],[49,86,21,19],[111,86,21,19],
         [42,38,12],[118,38,12],[49,86,9],[111,86,9],[80,39,6]],
        [[80,60,3],[44,21,6],[116,21,6],[49,72,4],[111,72,4],[42,38,5],[118,38,5],[49,86,2],[111,86,2],[80,39,5]]),
    // Castle
    picture(9, [
        [[20,44],[38,16],[56,44]], [[104,44],[122,16],[140,44]],
        [[20,44],[56,44],[56,105],[20,105]], [[104,44],[140,44],[140,105],[104,105]],
        [[56,105],[56,58],[68,58],[68,49],[92,49],[92,58],[104,58],[104,105]],
        [[68,105],[68,83],[80,73],[92,83],[92,105]],
        [[80,49],[80,12],[102,21],[80,30]],
    ], [[38,63,9],[122,63,9],[80,61,6],[80,90,5]],
    [[38,33,2],[122,33,2],[38,87,4],[122,87,4],[62,70,6],[80,81,3],
     [38,63,5],[122,63,5],[80,61,5],[80,90,5],[89,21,2]]),
];
