var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var Member = /** @class */ (function () {
    function Member(contact) {
        this.memberId = Member.nextId++;
        this.contact = contact;
        this.borrowedItems = [];
    }
    Member.prototype.getDetails = function () {
        return "Member ID: ".concat(this.memberId, ", Contact: ").concat(this.contact, ", Borrowed Items: ").concat(this.borrowedItems.join(", "));
    };
    Member.nextId = 1;
    return Member;
}());
var LibraryItem = /** @class */ (function () {
    function LibraryItem(title) {
        this.itemId = LibraryItem.nextId++;
        this.title = title;
        this.isAvailable = true;
    }
    LibraryItem.nextId = 1;
    return LibraryItem;
}());
var Book = /** @class */ (function (_super) {
    __extends(Book, _super);
    function Book(title, author) {
        var _this = _super.call(this, title) || this;
        _this.author = author;
        return _this;
    }
    Book.prototype.borrow = function (member) {
        if (this.isAvailable) {
            this.isAvailable = false;
            member.borrowedItems.push(this.title);
        }
        else {
            throw new Error("Item is not available for borrowing.");
        }
    };
    Book.prototype.returnItem = function () {
        this.isAvailable = true;
    };
    Book.prototype.calculateFine = function (daysLate) {
        return daysLate * 10000; // 10000 VND fine per day late
    };
    Book.prototype.getLoanPeriod = function () {
        return 30; // 30 days loan period for books
    };
    Book.prototype.getItemType = function () {
        return "Book";
    };
    return Book;
}(LibraryItem));
var Magazine = /** @class */ (function (_super) {
    __extends(Magazine, _super);
    function Magazine(title, issueNumber) {
        var _this = _super.call(this, title) || this;
        _this.issueNumber = issueNumber;
        return _this;
    }
    Magazine.prototype.borrow = function (member) {
        if (this.isAvailable) {
            this.isAvailable = false;
            member.borrowedItems.push(this.title);
        }
        else {
            throw new Error("Item is not available for borrowing.");
        }
    };
    Magazine.prototype.returnItem = function () {
        this.isAvailable = true;
    };
    Magazine.prototype.calculateFine = function (daysLate) {
        return daysLate * 5000; // 5000 VND fine per day late
    };
    Magazine.prototype.getLoanPeriod = function () {
        return 7; // 7 days loan period for magazines
    };
    Magazine.prototype.getItemType = function () {
        return "Magazine";
    };
    return Magazine;
}(LibraryItem));
var Loans = /** @class */ (function () {
    function Loans(member, item, dueDate) {
        this.loanId = Loans.nextId++;
        this.member = member;
        this.item = item;
        this.dueDate = dueDate;
        this.isReturned = false;
    }
    Loans.prototype.getDetails = function () {
        return "Loan ID: ".concat(this.loanId, ", Member: ").concat(this.member.contact, ", Item: ").concat(this.item.title, ", Due Date: ").concat(this.dueDate.toLocaleDateString(), ", Returned: ").concat(this.isReturned);
    };
    Loans.nextId = 1;
    return Loans;
}());
var Library = /** @class */ (function () {
    function Library() {
        this.items = [];
        this.members = [];
        this.loans = [];
    }
    Library.prototype.addItem = function (item) {
        this.items.push(item);
    };
    Library.prototype.addMember = function (member) {
        this.members.push(member);
    };
    Library.prototype.borrowItem = function (memberId, itemId) {
        var member = this.members.find(function (m) { return m.memberId === memberId; });
        var item = this.items.find(function (i) { return i.itemId === itemId; });
        if (!member || !item) {
            throw new Error("Member or Item not found.");
        }
        item.borrow(member);
        var loan = new Loans(member, item, new Date(Date.now() + item.getLoanPeriod() * 24 * 60 * 60 * 1000));
        loan.loanId = Loans.nextId++;
        loan.member = member;
        loan.item = item;
        loan.dueDate = new Date(Date.now() + item.getLoanPeriod() * 24 * 60 * 60 * 1000);
        loan.isReturned = false;
        this.loans.push(loan);
    };
    Library.prototype.returnItem = function (loanId) {
        var loan = this.loans.find(function (l) { return l.loanId === loanId; });
        if (!loan) {
            throw new Error("Loan not found.");
        }
        loan.item.returnItem();
        loan.isReturned = true;
    };
    Library.prototype.listAvailableItems = function () {
        return this.items.filter(function (item) { return item.isAvailable; });
    };
    Library.prototype.listMemberLoanns = function (memberId) {
        return this.loans.filter(function (loan) { return loan.member.memberId === memberId && !loan.isReturned; });
    };
    Library.prototype.calculateTotalFine = function (memberId) {
        var loans = this.loans.filter(function (loan) { return loan.member.memberId === memberId && !loan.isReturned; });
        var totalFine = 0;
        for (var _i = 0, loans_1 = loans; _i < loans_1.length; _i++) {
            var loan = loans_1[_i];
            var daysLate = Math.max(0, (new Date().getTime() - loan.dueDate.getTime()) / (1000 * 60 * 60 * 24));
            totalFine += loan.item.calculateFine(daysLate);
        }
        return totalFine;
    };
    Library.prototype.getItemCount = function () {
        return this.items.length;
    };
    Library.prototype.updateItemTitle = function (itemId, newTitle) {
        var item = this.items.find(function (i) { return i.itemId === itemId; });
        if (!item) {
            throw new Error("Item not found.");
        }
        item.title = newTitle;
    };
    Library.prototype.FindEntityById = function (id, entities) {
        return entities.find(function (entity) { return entity.itemId === id; });
    };
    return Library;
}());
//1.Tính năng thêm thành viên
var library = new Library();
var member1 = new Member("mem1");
var book1 = new Book("The Great Gatsby", "F. Scott Fitzgerald");
var magazine1 = new Magazine("National Geographic", 2023);
library.addMember(member1);
//2.Thêm sách và tạp chí vào thư viện
library.addItem(book1);
library.addItem(magazine1);
//3.Tính năng mượn sách và tạp chí
library.borrowItem(member1.memberId, book1.itemId);
console.log(member1.getDetails());
console.log(library.listAvailableItems());
//4.Tính năng trả sách và tạp chí
library.returnItem(1);
//5.Hiển thị danh sách các tài liệu có sẵn
console.log(library.listAvailableItems());
//6.Hiển thị danh sách tài liệu đang ký mượn của thành viên
console.log(library.listMemberLoanns(member1.memberId));
//7.Tính tổng tiền phạt của thành viên
console.log(library.calculateTotalFine(member1.memberId));
//8.Thống kê số lượng tài liệu trong thư viện
console.log("Total items in library: ".concat(library.getItemCount()));
//9.Cập nhật tiêu đề của một tài liệu
library.updateItemTitle(book1.itemId, "The Great Gatsby - Updated");
//10.Tìm kiếm tài liệu theo ID
console.log(library.FindEntityById(book1.itemId, library.items).getDetails());
//11.Thoát chương trình
console.log("Exiting the program.");
