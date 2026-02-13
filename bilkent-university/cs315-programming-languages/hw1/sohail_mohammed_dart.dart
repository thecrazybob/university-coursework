var rootLevel = 'I am defined above main()';

void main() {

var global = 'I am defined globally';

void subLevel1() { // Sub function declaration at depth level 1
	
	print('subLevel1(): ' + global); // works as global is available everywhere
	print('subLevel1(): ' + rootLevel); // works as rootLevel is available everywhere
	
	var varLevel1 = "I am defined in subLevel1()";

	void subLevel2() {
		
		print('subLevel2(): ' + varLevel1); // works as varLevel1 is in parent function

		var varLevel2 = "I am defined in subLevel2()"; 
		
		String subLevel3() {
			
			print('subLevel3(): ' + varLevel1); // works as varLevel1 is in parent function
			print('subLevel3(): ' + varLevel2); // works as varLevel2 is in parent function
			
			var varLevel3 = "I am defined in subLevel3()";

			return varLevel3;
		}

		var returnValue = subLevel3();
		print('returnValue: ' + returnValue); // works as value was returned from function
			
	}

	subLevel2();

}

void siblingLevel1() {

	// Uncommenting below line generates an expected error
	// print('siblingLevel1: ' + varLevel1); // undefined as varLevel1 is defined in a sibling function, not a parent one

}

subLevel1(); // call function
siblingLevel1(); // call sibling function

if (1==1) {

	print('inside if: ' + global); // can access global variables

}

}
