'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function ordersDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('FIXED BEHAVIOUR: orders.list sorts mixed DD/MM/YYYY dates chronologically', function () {
  const db = ordersDb();

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
});

test('FIXED BEHAVIOUR: YYYY-MM-DD filters use chronological DD/MM/YYYY dates', function () {
  const db = ordersDb();

  assert.deepEqual(
    orders.list(db, { from: '2022-02-01' }).map(function (order) { return order.id; }),
    [1]
  );
  assert.deepEqual(
    orders.list(db, { to: '2022-02-01' }).map(function (order) { return order.id; }),
    [2, 3]
  );
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts picker dates but does not validate them', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey('2022-13-40'), '40/13/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement amount updates Meera to ₹732.01', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, 500, 'upi', 'payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(db.settlements.length, 1);
  assert.equal(db.nextSettlementId, 502);
});

test('FIXED BEHAVIOUR: string settlement amount updates numeric totals', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlement amounts are rejected without updates', function () {
  [0, -500].forEach(function (amount) {
    const db = customerDb();
    const result = ledger.recordSettlement(db, 1, amount, 'upi', 'payment');

    assert.equal(result.ok, false);
    assert.equal(result.error, 'Settlement amount must be greater than zero');
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
    assert.equal(db.nextSettlementId, 501);
  });
});

test('FIXED BEHAVIOUR: non-numeric settlement amount is rejected without updates', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, 'not-a-number', 'upi', 'payment');

  assert.equal(result.ok, false);
  assert.equal(result.error, 'Settlement amount must be greater than zero');
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
  assert.equal(db.nextSettlementId, 501);
});

test('CORRECT BEHAVIOUR: orders.list sorts and filters mixed dates chronologically', function () {
  const db = ordersDb();

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
  assert.deepEqual(
    orders.list(db, { from: '2022-02-01' }).map(function (order) { return order.id; }),
    [1]
  );
  assert.deepEqual(
    orders.list(db, { to: '2022-02-01' }).map(function (order) { return order.id; }),
    [2, 3]
  );
  assert.deepEqual(
    orders.list(db, { from: '2022-01-01', to: '2022-02-01' }).map(function (order) { return order.id; }),
    [2]
  );
});

test('CORRECT BEHAVIOUR: string settlement amounts are numeric and invalid amounts are rejected', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);

  [0, -500, 'not-a-number'].forEach(function (amount) {
    const invalidDb = customerDb();
    const invalidResult = ledger.recordSettlement(invalidDb, 1, amount, 'upi', 'payment');

    assert.equal(invalidResult.ok, false);
    assert.equal(invalidDb.customers[0].totalSettled, 1200);
    assert.equal(invalidDb.customers[0].balance, 1232.01);
    assert.equal(invalidDb.settlements.length, 0);
    assert.equal(invalidDb.nextSettlementId, 501);
  });
});
