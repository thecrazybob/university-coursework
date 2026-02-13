# 1. LOCATION OF TESTS

print "--- 1. LOCATION OF TESTS ---" . "\n";

# Pre-test loop

$i = 0;

while ($i < 10) { # Runs till $i becomes 10
  
  print "Pre-test loop iteration " . $i . "\n";
  
  $i++;
  
}

# Post-test loop ($i = 10 at this point)
do {
  print "Post-test loop iteration " . $i . "\n"; # Runs once since 
post-test
}
while ($i < 9); # Post-test condition fails - this should not run

# end of 1. LOCATION OF TESTS

# 2. LOOP CONTROL MECHANISMS

print "--- 2. LOOP CONTROL MECHANISMS ---" . "\n";

$i = 0;
$j = 0;

OuterLoop:
while ($i < 5) {

  print "OuterLoop Iteration " . $i . "\n";
  
  # goto AnotherLoop; # Uncomment to jump to AnotherLoop
  # redo OuterLoop; # Uncomment to redo AnotherLoop

  InnerLoop:
  while ($j < 10) {
    
    if ($j == 2) {
      next; # Skip iteration when $j == 2
    }
    
    last OuterLoop if ($i == 1 && $j == 7); # Conditional labeled exit 
for OuterLoop

    print "  InnerLoop Iteration " . $j . "\n";
    
  }
  continue {
    $j++;
  }

  # Uncomment to exit unconditionally after first iteration of 
OuterLoop
  # last;

}
continue {
  
  $j = 0;
  $i++;
  
}

$k = 0;
AnotherLoop:
while ($k < 5) {
  print "  AnotherLoop Iteration " . $k . "\n";
}
continue {
  $k++;
}

# end of 2. LOOP CONTROL MECHANISMS
