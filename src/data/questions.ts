import { Question } from '../types';

export const QUESTION_BANK: Question[] = [
  {
    id: 1,
    level: 'Thông hiểu',
    question: 'Khi gọi hàm f(1, 2, 3), thì khi định nghĩa hàm f có bao nhiêu tham số?',
    options: ['1', '2', '3', '4'],
    correctAnswer: 2,
    explanation: 'Hàm f(1, 2, 3) truyền vào 3 đối số, nên định nghĩa hàm f tương ứng cần có 3 tham số.'
  },
  {
    id: 2,
    level: 'Nhận biết',
    question: 'Khi gọi hàm, giá trị được truyền vào hàm được gọi là gì?',
    options: ['Tham số', 'Hiệu số', 'Đối số', 'Hàm số'],
    correctAnswer: 2,
    explanation: 'Giá trị thực tế được truyền vào hàm khi gọi hàm được gọi là đối số (argument).'
  },
  {
    id: 3,
    level: 'Thông hiểu',
    question: 'Ta gọi hàm f(\'5.0\'). Các tham số của f có kiểu dữ liệu gì sau đây?',
    options: ['str', 'float', 'int', 'Không xác định'],
    correctAnswer: 0,
    explanation: '\'5.0\' nằm trong dấu ngoặc đơn nên nó là một chuỗi (string).'
  },
  {
    id: 4,
    level: 'Thông hiểu',
    question: 'Hàm f được khai báo f(a, b, c). Số lượng đối số truyền vào là bao nhiêu?',
    options: ['3', '2', '1', '4'],
    correctAnswer: 0,
    explanation: 'Số lượng đối số truyền vào phải tương ứng với số lượng tham số đã khai báo (a, b, c). Ở đây là 3.'
  },
  {
    id: 5,
    level: 'Nhận biết',
    question: 'Khi khai báo hàm, thành phần nào sau đây được định nghĩa và được dùng như biến trong hàm?',
    options: ['Tham số', 'Đối số', 'Dữ liệu', 'Giá trị'],
    correctAnswer: 0,
    explanation: 'Tham số (parameter) được định nghĩa trong khai báo hàm và hoạt động như biến cục bộ bên trong hàm.'
  },
  {
    id: 6,
    level: 'Thông hiểu',
    question: 'Phát biểu nào sau đây là đúng khi nói về hàm?',
    options: [
      'Hàm là một lệnh mô tả một thao tác nhất định và có thể được thực hiện từ nhiều vị trí.',
      'Hàm là một dãy lệnh mô tả một số thao tác nhất định và được thực hiện từ 1 vị trí.',
      'Hàm là một dãy lệnh mô tả một số thao tác nhất định và không thể thực hiện từ nhiều vị trí.',
      'Hàm là một dãy lệnh mô tả một số thao tác nhất định và có thể được thực hiện (được gọi) từ nhiều vị trí trong chương trình.'
    ],
    correctAnswer: 3,
    explanation: 'Hàm giúp tái sử dụng mã nguồn bằng cách gom nhóm các lệnh và gọi chúng từ nhiều nơi.'
  },
  {
    id: 7,
    level: 'Thông hiểu',
    question: 'Chọn phát biểu đúng trong các phát biểu sau đây:',
    options: [
      'Lời gọi hàm không có lỗi nếu tham số được truyền chưa có giá trị.',
      'Số lượng giá trị được truyền vào hàm bằng số tham số trong khai báo của hàm.',
      'Tham số là giá trị được truyền vào khi gọi hàm.',
      'Tham số là giá trị được truyền vào khi kết thúc chương trình.'
    ],
    correctAnswer: 1,
    explanation: 'Thông thường, số lượng đối số truyền vào phải khớp với số lượng tham số khai báo.'
  },
  {
    id: 8,
    level: 'Vận dụng',
    question: 'Cho đoạn chương trình:\ndef f(x,y):\n    return x + y\nprint(f(1,4))\nChương trình trả về kết quả nào sau đây?',
    options: ['10', '18', '5', '30'],
    correctAnswer: 2,
    explanation: 'Hàm f thực hiện phép cộng x + y. Với x=1, y=4 thì kết quả là 5.'
  },
  {
    id: 9,
    level: 'Thông hiểu',
    question: 'Chọn phát biểu sai trong các phát biểu sau đây?',
    options: [
      'Một hàm khi khai báo có một tham số nhưng khi gọi hàm có thể có 2 đối số.',
      'Tham số được định nghĩa khi khai báo hàm.',
      'Tham số và đối số có một số điểm khác nhau.',
      'Khi gọi hàm, các tham số sẽ được truyền bằng giá trị thông qua đối số của hàm.'
    ],
    correctAnswer: 0,
    explanation: 'Nếu hàm khai báo 1 tham số thì khi gọi chỉ được truyền 1 đối số (trừ trường hợp tham số mặc định).'
  },
  {
    id: 10,
    level: 'Vận dụng',
    question: 'Giả sử hàm f có hai tham số khi khai báo. Khi gọi hàm, 2 giá trị đối số nào sau đây truyền vào sẽ gây lỗi?',
    options: ['2, 3', '10, c', '“a”, “b”', '“a”, “3”'],
    correctAnswer: 1,
    explanation: 'Nếu \'c\' là một tên biến chưa được định nghĩa trước đó, nó sẽ gây ra lỗi NameError.'
  },
  {
    id: 11,
    level: 'Nhận biết',
    question: 'Trong Python biến được khai báo và sử dụng bên trong một hàm được gọi với tên nào sau đây?',
    options: ['Biến địa phương.', 'Biến riêng.', 'Biến tổng thể.', 'Biến thông thường.'],
    correctAnswer: 0,
    explanation: 'Biến khai báo bên trong hàm là biến địa phương (local variable).'
  },
  {
    id: 12,
    level: 'Thông hiểu',
    question: 'Nếu muốn biến bên ngoài hàm vẫn có tác dụng bên trong hàm thì cần khai báo lại biến này bên trong hàm với từ khoá nào sau đây?',
    options: ['global.', 'def.', 'Không thể thực hiện.', 'all.'],
    correctAnswer: 0,
    explanation: 'Từ khóa global dùng để chỉ định rằng biến đang dùng là biến toàn cục.'
  },
  {
    id: 13,
    level: 'Thông hiểu',
    question: 'Giả sử hàm f có hai tham số khi khai báo. Khi gọi hàm, 2 giá trị đối số nào sau đây truyền vào là đúng?',
    options: ['2, 3', '10, c', 'a, b', 'a, “3”'],
    correctAnswer: 0,
    explanation: 'Truyền hai giá trị số cụ thể 2, 3 là cách gọi hàm hợp lệ.'
  },
  {
    id: 14,
    level: 'Thông hiểu',
    question: 'Điền từ vào chỗ (…) trong phát biểu sau: “Trong Python tất cả các biến khai báo bên trong hàm đều có tính …, không có hiệu lực ở bên … hàm”',
    options: ['địa phương, trong.', 'cục bộ, ngoài.', 'địa phương, ngoài.', 'toàn cục, ngoài.'],
    correctAnswer: 1,
    explanation: 'Biến trong hàm có tính cục bộ và không có hiệu lực bên ngoài hàm.'
  },
  {
    id: 15,
    level: 'Thông hiểu',
    question: 'Khi gọi hàm f(6, 3), thì khi định nghĩa hàm f có bao nhiêu tham số?',
    options: ['1', '2', '3', '4'],
    correctAnswer: 1,
    explanation: 'Lời gọi f(6, 3) có 2 đối số nên định nghĩa cần 2 tham số.'
  },
  {
    id: 16,
    level: 'Thông hiểu',
    question: 'Phát biểu nào dưới đây là sai về phạm vi tác dụng của biến trong Python?',
    options: [
      'Biến được khai báo bên trong hàm chỉ có tác dụng trong hàm đó.',
      'Biến được khai báo bên ngoài hàm sẽ không có tác dụng bên trong hàm như một biến.',
      'Biến khai báo bên ngoài nếu muốn có tác dụng bên trong hàm thì cần khai báo lại trong hàm với từ khóa global.',
      'Biến bên trong hàm sẽ có tác dụng trong tất cả các hàm và bên ngoài.'
    ],
    correctAnswer: 3,
    explanation: 'Biến bên trong hàm chỉ có tác dụng cục bộ, không có tác dụng ở các hàm khác hay bên ngoài.'
  },
  {
    id: 17,
    level: 'Nhận biết',
    question: 'Chọn phát biểu đúng trong các phát biểu sau đây?',
    options: [
      'Một hàm khi khai báo có một tham số nhưng khi gọi hàm có thể có 2 đối số.',
      'Tham số được định nghĩa khi khai báo hàm.',
      'Đối số được định nghĩa khi khai báo hàm.',
      'Khi gọi hàm, các tham số sẽ được truyền nhiều hơn giá trị thông qua đối số của hàm.'
    ],
    correctAnswer: 1,
    explanation: 'Tham số được xác định tại thời điểm định nghĩa (khai báo) hàm.'
  },
  {
    id: 18,
    level: 'Nhận biết',
    question: 'Chọn phát biểu đúng trong các phát biểu sau đây?',
    options: [
      'Biến toàn cục được khai báo bên trong hàm',
      'Biến cục bộ được khai báo bên ngoài hàm',
      'Biến toàn cục được khai báo bên ngoài hàm',
      'Biến địa phương được khai báo bên ngoài hàm'
    ],
    correctAnswer: 2,
    explanation: 'Biến toàn cục (global variable) được khai báo ở cấp cao nhất của chương trình, bên ngoài các hàm.'
  },
  {
    id: 19,
    level: 'Vận dụng',
    question: 'Cho đoạn chương trình:\ndef f(a, b):\n    return a + b + N\nN = 5\nprint(f(2, 3))\nChương trình trả về kết quả nào sau đây?',
    options: ['10', '18', '5', '30'],
    correctAnswer: 0,
    explanation: 'a=2, b=3, N=5. Kết quả: 2 + 3 + 5 = 10.'
  },
  {
    id: 20,
    level: 'Thông hiểu',
    question: 'Hàm f được khai báo f(x). Số lượng đối số truyền vào là bao nhiêu?',
    options: ['3', '2', '1', '4'],
    correctAnswer: 2,
    explanation: 'Khai báo f(x) có 1 tham số x, nên cần truyền vào 1 đối số.'
  }
];
