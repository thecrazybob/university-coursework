# 1. LOCATION OF TESTS

print("--- 1. LOCATION OF TESTS ---")
  
# Pre-test loop
i = 0

while i < 10:  # Runs till i becomes 10
  
  print("Pre-test loop iteration " + str(i))
  i += 1

# end of 1. LOCATION OF TESTS

# 2. LOOP CONTROL MECHANISMS

print("--- 2. LOOP CONTROL MECHANISMS ---")

i = 0
j = 0

# OuterLoop
while (i < 5):

  if i == 2:
    break # Unconditional exit

  print("OuterLoop Iteration " + str(i))

  # InnerLoop
  while j < 10:
    
    if j == 2:
      j += 1
      continue # Skip iteration when i == 2
    
    if j == 7:
      break # Unconditional exit
    
    print("  InnerLoop Iteration " + str(j))
    j += 1

  j = 0
  i += 1

# end of 2. LOOP CONTROL MECHANISMS 
