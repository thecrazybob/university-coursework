<html>
<head>
<title>Scoping in PHP</title>
</head>
<body>
<?php

$global = "I am defined globally" . PHP_EOL; // Global variable

function subLevel1() { // Sub function declaration at depth level 1

	echo $global; // Undefined as global variables are not available in local scope

	global $global; // Access global variable $global
	echo $global; // Outputs "I am defined globally"
	
	$varLevel1 = "I am defined in subLevel1()" . PHP_EOL;	

	function subLevel2() {
		
		echo $varLevel1; // Undefined because Out of function scope
		
		$varLevel2 = "I am defined in subLevel2()" . PHP_EOL;

		function subLevel3() {
			
			static $count = 0;

			echo $varLevel2; // Undefined as out of function scope

			global $varLevel3; // global variables cannot be defined inside a function
			$varLevel3  = "I am defined in subLevel3()" . PHP_EOL;
			
			$count += 1;
			
			echo "count: " . $count . PHP_EOL; // should increment each time as static variables retain their value
			return $varLevel3;
			
		}

		$varLevel3 = subLevel3();

		subLevel3(); // second execution to show static $count increments

		echo $varLevel3; // works since subLevel3() returns it - still not available in this scope
	}

	subLevel2();		
}

function siblingLevel1() { // Sibling function to subLevel1()

	echo "siblingLevel1(): " . $varLevel1  . PHP_EOL; // Undefined as unable to access variables defined in sibling functions

}

subLevel1(); // call function
siblingLevel1(); // call sibling function

if (1===1) {
	echo "echo inside if: " . $global; // access global variable directly
					   // since non-function code blocks
					   // do not have their own scope
}

?>
</body>
</html>
