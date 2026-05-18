class MenuItem {
  constructor(name, price, category) {
    this.name = name;
    this.price = price;
    this.category = category;
  }

  getDescription() {
    return `${this.name} (${this.category}) — ₹${this.price}`;
  }
}

class SpecialItem extends MenuItem {
  constructor(name, price, category, chefName) {
    super(name, price, category);
    this.chefName = chefName;
  }

  getDescription() {
    return `${this.name} — Chef's Special by ${this.chefName} (${this.category}) — ₹${this.price}`;
  }
}

class Order {
  constructor(item) {
    this.orderId = Order.generateOrderId(); 
    this.item = item;
    this.total = this.calculateTotal();
  }

  static generateOrderId() {
    return "ORD-" + Math.floor(Math.random() * 1000);
  }

  calculateTotal() {
    return this.item.price * 1.05; 
  }
}

class PaymentService {
  static processPayment(order) {
    return new Promise((resolve) => {
      setTimeout(() => {resolve(`Payment of ₹${order.total.toFixed(2)} confirmed!`);}, 2000);
    });
  }
}

class DeliveryTracker {
  constructor() {
    this.stages = ["Order Placed", "Payment Confirmed", "Preparing Food", "Out for Delivery", "Delivered",];
  }

  async track(onUpdate) {
    for(const stage of this.stages) {
      await new Promise((r) => setTimeout(r, 2000));
      onUpdate(stage);
    }
  }
}

class FoodOrderingApp {
  constructor() {
    this.orderPlaced = false;
    this.paymentDone = false;
    this.currentOrder = null;

    this.menu = [
      new MenuItem("Veg Burger", 80, "Burgers"),
      new MenuItem("Paneer Wrap", 95, "Wraps"),
      new MenuItem("Masala Dosa", 60, "South Indian"),
      new MenuItem("Chicken Biryani", 180, "Rice"),
      new MenuItem("Pasta Arrabbiata", 120, "Pasta"),
      new SpecialItem("Butter Chicken", 220, "North Indian", "Chef Ramesh"),
      new SpecialItem("Truffle Mushroom Pizza", 350, "Pizza", "Chef Anita"),
    ];

    this.foodSelect = document.getElementById("food-select");
    this.placeOrderBtn = document.getElementById("place-order-btn");
    this.orderSection = document.getElementById("order-section");
    this.orderDetails = document.getElementById("order-details");
    this.payBtn = document.getElementById("pay-btn");
    this.trackingSection = document.getElementById("tracking-section");
    this.statusText = document.getElementById("status-text");
    this.messageBox = document.getElementById("message-box");

    this.init();
  }

  init() {
    this.menu.forEach((item, i) => {
      const option = document.createElement("option");
      option.value = i;
      option.textContent = item.getDescription();
      this.foodSelect.appendChild(option);
    });

    this.placeOrderBtn.addEventListener("click", () => this.placeOrder());
    this.payBtn.addEventListener("click", () => this.processPayment());
  }

  placeOrder() {
    const idx = this.foodSelect.value;

    if(idx === "") {
      this.showMessage("Please select a food item first.");
      return;
    }

    if(this.orderPlaced) {
      this.showMessage("An order is already placed.");
      return;
    }

    const item = this.menu[idx];
    this.currentOrder = new Order(item);
    this.orderPlaced = true;

    const tax = (this.currentOrder.total - item.price).toFixed(2);

    this.orderDetails.innerHTML = 
    `<p>Order ID: ${this.currentOrder.orderId}</p>
    <p>Food Item: ${item.name}</p>
    <p>Total Price: ₹${this.currentOrder.total.toFixed(2)}</p>`;

    this.orderSection.classList.remove("hidden");
    this.payBtn.disabled = false;
    this.foodSelect.disabled = true;
    this.placeOrderBtn.disabled = true;

    this.showMessage("Order placed! Proceed to payment.");
  }

  async processPayment() {
    if(!this.orderPlaced) {
      this.showMessage("Place an order first.");
      return;
    }

    if(this.paymentDone) {
      this.showMessage("Payment already done.");
      return;
    }

    this.payBtn.disabled = true;
    this.showMessage("Processing payment...");

    try {
      const result = await PaymentService.processPayment(this.currentOrder);
      this.paymentDone = true;
      this.showMessage(result, "success");
      this.trackDelivery();
    } catch(err) {
      this.showMessage(err, "error");
      this.payBtn.disabled = false;
    }
  }

  async trackDelivery() {
    this.trackingSection.classList.remove("hidden");
    const tracker = new DeliveryTracker();

    await tracker.track((stage) => {
      this.statusText.textContent = stage;
    });

    this.showMessage("Your food has been delivered! Enjoy your meal.");
  }

  showMessage(message) {
    this.messageBox.textContent = message;
  }
}

document.addEventListener("DOMContentLoaded", () => new FoodOrderingApp());