class Member {
    public static nextId = 1;
    public memberId: number;
    public contact: string;
    public borrowedItems: string[];

    constructor(contact: string) {
        this.memberId = Member.nextId++;
        this.contact = contact;
        this.borrowedItems = [];
    }

    getDetails(): string {
        return `Member ID: ${this.memberId}, Contact: ${this.contact}, Borrowed Items: ${this.borrowedItems.join(", ")}`;
    }

}

abstract class LibraryItem {
    public static nextId = 1;
    public itemId: number;
    public title: string;
    public isAvailable: boolean;

    constructor(title: string) {
        this.itemId = LibraryItem.nextId++;
        this.title = title;
        this.isAvailable = true;
    }

    abstract borrow(member: Member): void;
    abstract returnItem(): void;
    abstract calculateFine(daysLate: number): number;
    abstract getLoanPeriod(): number;
    abstract getItemType(): string;
}

class Book extends LibraryItem {
    public author: string;

    constructor(title: string, author: string) {
        super(title);
        this.author = author;
    }

    borrow(member: Member): void {
        if (this.isAvailable) {
            this.isAvailable = false;
            member.borrowedItems.push(this.title);
        } else {
            throw new Error("Item is not available for borrowing.");
        }
    }

    returnItem(): void {
        this.isAvailable = true;
    }

    calculateFine(daysLate: number): number {
        return daysLate * 10000; // 10000 VND fine per day late
    }

    getLoanPeriod(): number {
        return 30; // 30 days loan period for books
    }

    getItemType(): string {
        return "Book";
    }
}   

class Magazine extends LibraryItem {
    public issueNumber: number;

    constructor(title: string, issueNumber: number) {
        super(title);
        this.issueNumber = issueNumber;
    }

    borrow(member: Member): void {
        if (this.isAvailable) {
            this.isAvailable = false;
            member.borrowedItems.push(this.title);
        } else {
            throw new Error("Item is not available for borrowing.");
        }
    }

    returnItem(): void {
        this.isAvailable = true;
    }

    calculateFine(daysLate: number): number {
        return daysLate * 5000; // 5000 VND fine per day late
    }

    getLoanPeriod(): number {
        return 7; // 7 days loan period for magazines
    }

    getItemType(): string {
        return "Magazine";
    }
}

class Loans {
    public static nextId = 1;
    public loanId: number;
    public member: Member;
    public item: LibraryItem;
    public dueDate: Date;
    public isReturned: boolean;

    constructor(member: Member, item: LibraryItem, dueDate: Date) {
        this.loanId = Loans.nextId++;
        this.member = member;
        this.item = item;
        this.dueDate = dueDate;
        this.isReturned = false;
    }

    getDetails(): string {
        return `Loan ID: ${this.loanId}, Member: ${this.member.contact}, Item: ${this.item.title}, Due Date: ${this.dueDate.toLocaleDateString()}, Returned: ${this.isReturned}`;
    }
}

class Library {
    public items: LibraryItem[]; 
    public members: Member[];
    public loans: Loans[];

    constructor() {
        this.items = [];
        this.members = [];
        this.loans = [];
    }

    addItem(item: LibraryItem): void {
        this.items.push(item);
    }

    addMember(member: Member): void {
        this.members.push(member);
    }

    borrowItem(memberId: number, itemId: number): void {
        const member = this.members.find(m => m.memberId === memberId);
        const item = this.items.find(i => i.itemId === itemId);

        if (!member || !item) {
            throw new Error("Member or Item not found.");
        }

        item.borrow(member);
        const loan = new Loans(member, item, new Date(Date.now() + item.getLoanPeriod() * 24 * 60 * 60 * 1000));
        loan.loanId = Loans.nextId++;
        loan.member = member;
        loan.item = item;
        loan.dueDate = new Date(Date.now() + item.getLoanPeriod() * 24 * 60 * 60 * 1000);
        loan.isReturned = false;
        this.loans.push(loan);
    }

    returnItem(loanId: number): void {
        const loan = this.loans.find(l => l.loanId === loanId);
        if (!loan) {
            throw new Error("Loan not found.");
        }

        loan.item.returnItem();
        loan.isReturned = true;
    }

    listAvailableItems(): LibraryItem[] {
        return this.items.filter(item => item.isAvailable);
    }

    listMemberLoanns(memberId: number): Loans[] {
        return this.loans.filter(loan => loan.member.memberId === memberId && !loan.isReturned);
    }

    calculateTotalFine(memberId: number): number {
        const loans = this.loans.filter(loan => loan.member.memberId === memberId && !loan.isReturned);
        let totalFine = 0;

        for (const loan of loans) {
            const daysLate = Math.max(0, (new Date().getTime() - loan.dueDate.getTime()) / (1000 * 60 * 60 * 24));
            totalFine += loan.item.calculateFine(daysLate);
        }

        return totalFine;
    }

    getItemCount(): number {
        return this.items.length;
    }

    updateItemTitle(itemId: number, newTitle: string): void {
        const item = this.items.find(i => i.itemId === itemId);
        if (!item) {
            throw new Error("Item not found.");
        }
        item.title = newTitle;
    }

    FindEntityById<T extends { itemId: number }>(id: number, entities: T[]): T | undefined {
        return entities.find(entity => entity.itemId === id);
    }

}

//1.Tính năng thêm thành viên
const library = new Library();
const member1 = new Member("mem1");
const book1 = new Book("The Great Gatsby", "F. Scott Fitzgerald");
const magazine1 = new Magazine("National Geographic", 2023);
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
console.log(`Total items in library: ${library.getItemCount()}`);
//9.Cập nhật tiêu đề của một tài liệu
library.updateItemTitle(book1.itemId, "The Great Gatsby - Updated");
//10.Tìm kiếm tài liệu theo ID
console.log(library.FindEntityById<Book>(book1.itemId, library.items)!.getDetails());
//11.Thoát chương trình
console.log("Exiting the program.");
