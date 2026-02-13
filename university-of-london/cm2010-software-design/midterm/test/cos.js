const { cos } = require('../script.js');
const { expect } = require('chai');

describe('cos function', function() {
    it('calculates cosine of 0', function() {
      let form = { display: { value: '0' } };
      cos(form);
      expect(parseFloat(form.display.value)).to.equal(1);
    });

    it('calculates cosine of positive value (Math.PI/3)', function() {
      let form = { display: { value: `${Math.PI/3}` } };
      cos(form);
      expect(parseFloat(form.display.value)).to.be.closeTo(0.5, 0.01);
    });

    it('calculates cosine of negative value', function() {
      let form = { display: { value: '-1' } };
      cos(form);
      expect(parseFloat(form.display.value)).to.be.closeTo(Math.cos(-1), 0.01);
    });
});
