const { addChar } = require('../script.js');
const { expect } = require('chai');

describe('addChar function', function() {
    it('appends a character to a non-null, non-zero input value', function() {
      let input = { value: '123' };
      addChar(input, '4');
      expect(input.value).to.equal('1234');
    });

    it('replaces a null or "0" input value with the given character', function() {
      let input = { value: '0' };
      addChar(input, '5');
      expect(input.value).to.equal('5');
    });

    it('correctly appends multiple characters in sequence', function() {
      let input = { value: '6' };
      addChar(input, '7');
      addChar(input, '8');
      expect(input.value).to.equal('678');
    });
});
