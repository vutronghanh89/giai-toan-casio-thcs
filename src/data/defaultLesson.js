export const DEFAULT_LESSON = {
  title: "Giải hệ phương trình bậc nhất hai ẩn bằng Casio fx-580VN X",
  calculatorModel: "fx-580VN X",
  problem:
    "Sử dụng máy tính cầm tay Casio fx-580VN X để tìm nghiệm của hệ phương trình: 2x + 3y = 7 và 3x - 2y = 4.",
  steps: [
    {
      id: 0,
      title: "Mở chức năng giải hệ phương trình",
      narration:
        "Để giải hệ phương trình bậc nhất hai ẩn, trước tiên các em nhấn phím MENU, sau đó nhấn phím số 9 để chọn tính năng Phương trình và Hệ phương trình.",
      keys: ["MENU", "9"],
      keyFrames: [
        {
          key: "MENU",
          lcdHeader: "MENU",
          lcdLines: ["1: Calculate  2: Cmplx", "9: Equation/Func"]
        },
        {
          key: "9",
          lcdHeader: "Equation / Func",
          lcdLines: ["1: Simultan Equation", "2: Polynomial"]
        }
      ],
      lcdHeader: "Equation / Func",
      lcdLines: ["1: Simultan Equation", "2: Polynomial"],
      solutionText:
        "Bước 1: Nhấn MENU → 9 (Chọn chức năng Giải hệ phương trình / Phương trình)."
    },
    {
      id: 1,
      title: "Chọn hệ phương trình 2 ẩn",
      narration:
        "Tiếp theo, nhấn phím số 1 để chọn hệ phương trình, sau đó nhấn phím số 2 để chọn loại hệ có hai ẩn x và y.",
      keys: ["1", "2"],
      keyFrames: [
        {
          key: "1",
          lcdHeader: "Simultan Equation",
          lcdLines: ["Number of Unknowns?", "Select 2~4"]
        },
        {
          key: "2",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  0x + 0y = 0", "  0x + 0y = 0"]
        }
      ],
      lcdHeader: "Simultan Equation",
      lcdLines: ["  0x + 0y = 0", "  0x + 0y = 0"],
      solutionText:
        "Bước 2: Nhấn 1 → 2 (Chọn hệ phương trình bậc nhất 2 ẩn)."
    },
    {
      id: 2,
      title: "Nhập các hệ số của phương trình thứ nhất",
      narration:
        "Ta nhập lần lượt các hệ số của phương trình thứ nhất là 2, bằng, 3, bằng, 7, bằng.",
      keys: ["2", "=", "3", "=", "7", "="],
      keyFrames: [
        {
          key: "2",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2_x + 0y = 0", "  0x + 0y = 0"]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 0_y = 0", "  0x + 0y = 0"]
        },
        {
          key: "3",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3_y = 0", "  0x + 0y = 0"]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 0_", "  0x + 0y = 0"]
        },
        {
          key: "7",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7_", "  0x + 0y = 0"]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  0_x + 0y = 0"]
        }
      ],
      lcdHeader: "Simultan Equation",
      lcdLines: ["  2x + 3y = 7", "  0_x + 0y = 0"],
      solutionText:
        "Bước 3: Nhập phương trình thứ nhất: 2 = 3 = 7 ="
    },
    {
      id: 3,
      title: "Nhập các hệ số của phương trình thứ hai",
      narration:
        "Tiếp tục nhập các hệ số của phương trình thứ hai: nhấn 3, bằng, âm 2, bằng, 4, bằng.",
      keys: ["3", "=", "(-)", "2", "=", "4", "="],
      keyFrames: [
        {
          key: "3",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3_x + 0y = 0"]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3x + 0_y = 0"]
        },
        {
          key: "(-)",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3x - _y = 0"]
        },
        {
          key: "2",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3x - 2_y = 0"]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3x - 2y = 0_"]
        },
        {
          key: "4",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3x - 2y = 4_"]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["  2x + 3y = 7", "  3x - 2y = 4"]
        }
      ],
      lcdHeader: "Simultan Equation",
      lcdLines: ["  2x + 3y = 7", "  3x - 2y = 4"],
      solutionText:
        "Bước 4: Nhập phương trình thứ hai: 3 = (-) 2 = 4 ="
    },
    {
      id: 4,
      title: "Đọc kết quả nghiệm x và y",
      narration:
        "Nhấn phím bằng lần thứ nhất màn hình hiện x bằng 2. Nhấn phím bằng thêm lần nữa màn hình hiện y bằng 1. Vậy hệ phương trình có nghiệm duy nhất là cặp số 2 và 1.",
      keys: ["=", "="],
      keyFrames: [
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["x = 2", ""]
        },
        {
          key: "=",
          lcdHeader: "Simultan Equation",
          lcdLines: ["x = 2", "y = 1"]
        }
      ],
      lcdHeader: "Simultan Equation",
      lcdLines: ["x = 2", "y = 1"],
      solutionText:
        "Bước 5: Nhấn = để xem x = 2; nhấn = tiếp để xem y = 1. Kết luận: Nghiệm (x; y) = (2; 1)."
    }
  ]
};
