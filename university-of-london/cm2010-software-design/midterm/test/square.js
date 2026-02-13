const { square } = require('../script.js');
const { expect } = require('chai');

describe('square function', function() {
    it('squares a positive number', function() {
      let form = { display: { value: '3' } };
      square(form);
      expect(parseFloat(form.display.value)).to.equal(9);
    });

    it('returns zero for input zero', function() {
      let form = { display: { value: '0' } };
      square(form);
      expect(parseFloat(form.display.value)).to.equal(0);
    });

    it('squares a negative number', function() {
      let form = { display: { value: '-4' } };
      square(form);
      expect(parseFloat(form.display.value)).to.equal(16);
    });
});
