'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('CORRECT BEHAVIOUR: inventory.check allows selling exactly one sellable unit', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty 2 but accepts qty 0 when sellable is 1', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CORRECT BEHAVIOUR: inventory.check allows the remaining unit after reserved stock', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CORRECT BEHAVIOUR: cancelling a pending order with route-shaped items restores stock', function () {
  const product = {
    id: 7,
    sku: 'SKU-7',
    name: 'Test product',
    hsn: '1006',
    price: 10,
    stock: 10,
    reserved: 2
  };
  const db = { products: [product], orders: [], nextOrderId: 1 };
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 3
  }];
  const beforeOrder = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };

  const order = orders.add(db, {
    status: 'pending',
    items: items,
    subtotal: 30,
    discount: 0,
    tax: 0,
    total: 30
  });
  const result = orders.cancel(db, order.id, 'Characterization test');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual({ beforeOrder, afterReserve, afterCancel }, {
    beforeOrder: { stock: 10, reserved: 2 },
    afterReserve: { stock: 7, reserved: 2 },
    afterCancel: { stock: 10, reserved: 2 }
  });
});

test('CORRECT BEHAVIOUR: inventory.check allows exactly the remaining sellable quantity but not more', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('CORRECT BEHAVIOUR: inventory.check rejects duplicate lines above total sellable stock', function () {
  const products = [{ id: 2, name: 'Dal', stock: 3, reserved: 0 }];
  const items = [{ id: 2, qty: 2 }, { id: 2, qty: 2 }];

  assert.deepEqual(inventory.check(products, items), {
    ok: false,
    msg: 'Dal is out of stock (3 sellable available)'
  });
});

test('CORRECT BEHAVIOUR: cancelling a pending order restores route-shaped items exactly once', function () {
  const product = {
    id: 7,
    sku: 'SKU-7',
    name: 'Test product',
    hsn: '1006',
    price: 10,
    stock: 10,
    reserved: 2
  };
  const db = { products: [product], orders: [], nextOrderId: 1 };
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 3
  }];

  inventory.reserve(db.products, items);
  const order = orders.add(db, {
    status: 'pending',
    items: items,
    subtotal: 30,
    discount: 0,
    tax: 0,
    total: 30
  });
  const firstCancel = orders.cancel(db, order.id, 'First cancellation');
  const afterFirstCancel = { stock: product.stock, reserved: product.reserved };
  const secondCancel = orders.cancel(db, order.id, 'Second cancellation');
  const afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.equal(firstCancel.ok, true);
  assert.equal(secondCancel.ok, false);
  assert.deepEqual(afterFirstCancel, { stock: 10, reserved: 2 });
  assert.deepEqual(afterSecondCancel, { stock: 10, reserved: 2 });
});
