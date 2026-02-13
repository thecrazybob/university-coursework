#!/usr/bin/perl

$global = "I am defined globally \n";

sub subLevel1 {

	print $global; # always works
	
	my $varLevel1 = "I am defined in subLevel1 as my\n";
	
	sub subLevel2 {

		print $varLevel1;
		local $varLevel2 = "I am defined in subLevel2 as local\n";	
	
		sub subLevel3 {
			
			print $varLevel1; 
			print $varLevel2;

			$varLevel3 = "I am defined in subLevel3\n";

		}
		
		print $varLevel3;
		subLevel3();

	}
		
	subLevel2();
}

sub siblingLevel1 {
	print "----------------- Running subLevel1() inside siblingLevel1() ----------- \n";
	subLevel1();
	print $varLevel1; # undefined as varLevel1 is in a different function

}

print "----------------- Running subLevel1() -----------------\n";
subLevel1();
siblingLevel1();

if (1==1) {
	
	print "----------------- Running if statement -----------------\n";
	print $global; # works - globals can be accessed here

}
