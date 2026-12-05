'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(name, sku, hsn, price, qty, gstRate) {
  return { name, sku, hsn, price, qty, gstRate };
}

function figuresSummary(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rows: figures.rows.map(function (row) {
      return {
        gstPercent: row.gstPercent,
        lineTax: row.lineTax
      };
    })
  };
}

function assertCurrentFigures(order, expectedInvoice, expectedCheckout) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepStrictEqual(figuresSummary(invoiceFigures), expectedInvoice);
  assert.deepStrictEqual(
    {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total
    },
    expectedCheckout
  );
}

test('CURRENT BEHAVIOUR: #1001 invoice uses supplied 5% and 12% rates without a coupon', function () {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      line('Basmati rice', 'GRN-001', '1006', 640, 1, 5),
      line('Table butter', 'DRY-002', '0405', 260, 1, 12)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 900,
    discount: 0,
    tax: 63.2,
    cgst: 31.6,
    sgst: 31.6,
    total: 963.2,
    rows: [
      { gstPercent: 5, lineTax: 32 },
      { gstPercent: 12, lineTax: 31.2 }
    ]
  }, {
    subtotal: 900,
    discount: 0,
    tax: 63.2,
    cgst: 31.6,
    sgst: 31.6,
    total: 963.2
  });
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 discount is applied to taxable subtotal before GST', function () {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      line('Basmati rice', 'GRN-001', '1006', 640, 1, 5),
      line('Sunflower oil', 'OIL-001', '1512', 190, 2, 5)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { gstPercent: 5, lineTax: 28.8 },
      { gstPercent: 5, lineTax: 17.1 }
    ]
  }, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9
  });
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 cap is applied before GST on a ₹2,240 order', function () {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      line('Groundnut oil', 'OIL-002', '1508', 1120, 2, 5)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { gstPercent: 5, lineTax: 104.5 }
    ]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008 all-18% order has no coupon and matching totals', function () {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      line('Masala chai', 'BEV-001', '0902', 140, 1, 18),
      line('Kokum concentrate', 'BEV-003', '2106', 180, 2, 18)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { gstPercent: 18, lineTax: 25.2 },
      { gstPercent: 18, lineTax: 64.8 }
    ]
  }, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590
  });
});

test('INVOICE MATCHES CHECKOUT: HSN slabs, coupon caps, GST split, and total', function () {
  const orders = [
    {
      id: 1001,
      coupon: '',
      items: [
        line('Basmati rice', 'GRN-001', '1006', 640, 1, undefined),
        line('Table butter', 'DRY-002', '0405', 260, 1, undefined)
      ]
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        line('Basmati rice', 'GRN-001', '1006', 640, 1, undefined),
        line('Sunflower oil', 'OIL-001', '1512', 190, 2, undefined)
      ]
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        line('Groundnut oil', 'OIL-002', '1508', 1120, 2, undefined)
      ]
    },
    {
      id: 1008,
      coupon: '',
      items: [
        line('Masala chai', 'BEV-001', '0902', 140, 1, undefined),
        line('Kokum concentrate', 'BEV-003', '2106', 180, 2, undefined)
      ]
    }
  ];

  for (const order of orders) {
    const checkout = pricing.computeTotals(order.items, order.coupon);
    const invoiceFigures = invoice.computeInvoiceFigures(order);

    assert.deepStrictEqual(figuresSummary(invoiceFigures), {
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      tax: checkout.tax,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      total: checkout.total,
      rows: checkout.lines.map(function (item) {
        return { gstPercent: item.gstPercent, lineTax: item.tax };
      })
    }, 'invoice should match checkout for order #' + order.id);
  }
});
