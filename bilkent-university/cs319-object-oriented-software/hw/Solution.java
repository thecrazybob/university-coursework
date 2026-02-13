import java.util.Date;
import java.text.SimpleDateFormat;
import java.text.DateFormat;
import java.util.Calendar;
import java.util.ArrayList;
import java.util.List;

class TodoList {
  
  public ListSortStrategy strategy;
  public String description;
  List<TodoList> lists = new ArrayList<>();
  List<Task> tasks = new ArrayList<>();

  public TodoList(ListSortStrategy strategy, String description) {
    this.strategy = strategy;
    this.description = description;
  }

  public String getLabel() {
    return strategy.toString();
  }

  public void addTask(Task task) {
    tasks.add(task);
  }

  public void addList(TodoList list) {
    lists.add(list);
  }
  
  public void contents() {

    System.out.println(this.description + " [" + this.getLabel() + "] {");
    
    for (Task task : tasks) {
      System.out.println(task.toString());
    }

    for (TodoList list : lists) {
      list.contents();
    }
    
    System.out.println("}");
  }
  
}

interface ListSortStrategy {
  public String toString();
}

class AlphabeticalOrder implements ListSortStrategy {

  public String toString() {
    return "Alphabetical Order"; 
  }

}

class TargetDates implements ListSortStrategy {

  public String toString() {
    return "Target Date Order";
  }

}

class AddedOrder implements ListSortStrategy {

  public String toString() {
    return "Add Order";
  }

}

//

interface Task {
  
  public void changeStatus(TaskStatus status);
  public String getDescription();
  public Date getTargetDate();
  public String getFormatDate();
  public TaskStatus getStatus();

}

interface TaskStatus {

  public String toString();
  
}

class BaseTask implements Task {

  public String description;
  public Date targetDate;
  public TaskStatus status;
  
  BaseTask (String description, int year, int month, int date) {
    this.description = description;
    Calendar calendar = Calendar.getInstance();
    calendar.set(year, month - 1, date);
    this.targetDate = calendar.getTime();
    this.status = new TaskStatusCreated();
  }

  public void changeStatus(TaskStatus status) {
    this.status = status;
  }

  public String getDescription () {
    return this.description;
  }

  public Date getTargetDate() {
    return this.targetDate;
  }

  public String getFormatDate() {
    DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");  
    return dateFormat.format(this.targetDate);  
  }

  public TaskStatus getStatus() {
    return status;
  }

  public String toString() {
    return "-"  + getDescription() + " " + getFormatDate() + " ["+ this.status.toString() 
+"]";
  }
  
}

class TaskStatusInProgress implements TaskStatus {
  
  public String toString() {
    return "In Progress";
  }
  
}

class TaskStatusCreated implements TaskStatus {
  
  public String toString() {
    return "Created";
  }
  
}

class TaskStatusCompleted implements TaskStatus {
  
  public String toString() {
    return "Completed";
  }
  
}

abstract class TaskOption implements Task {
  
  public Task task;
  
}

class TrackElapsedTime extends TaskOption {

  public String description;
  public Date targetDate;
  public TaskStatus status;
  
  public TrackElapsedTime(Task task) {
    this.task = task;
    this.description = task.getDescription();
    this.targetDate = task.getTargetDate();
    this.status = task.getStatus();
  }

  public void changeStatus(TaskStatus status) {
    this.status = status;
  }

  public String getDescription () {
    return this.description;
  }

  public Date getTargetDate() {
    return this.targetDate;
  }
  
  public String getFormatDate() {
    DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");  
    return dateFormat.format(this.targetDate);  
  }

  public TaskStatus getStatus() {
    return status;
  }

  public String toString() {
    return "-"  + task.getDescription() + " " + task.getFormatDate() + " ["+ 
task.getStatus().toString() +"]" + " [Elapsed time: " + track() + " days(s)]";
  }
  
  public long track() {

    return 0;
    
  }

}

class TrackStatusHistory extends TaskOption {

  public String description;
  public Date targetDate;
  public TaskStatus status;
  
  public TrackStatusHistory(Task task) {
    this.task = task;
    this.description = task.getDescription();
    this.targetDate = task.getTargetDate();
    this.status = task.getStatus();
  }

  public void changeStatus(TaskStatus status) {
    this.status = status;
  }

  public String getDescription () {
    return this.description;
  }

  public Date getTargetDate() {
    return this.targetDate;
  }

  public String getFormatDate() {
    DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");  
    return dateFormat.format(this.targetDate);  
  }

  public TaskStatus getStatus() {
    return status;
  }

  public String toString() {
    return "-"  + task.getDescription() + " " + task.getFormatDate() + " ["+ 
task.getStatus().toString() +"]" + " [Status History: " + track() + "]";
  }
  
  public String track() {

    if ( task.getStatus().toString() == "Completed" ) {
      return "Created->In Progress->Completed";  
    }
    else if ( task.getStatus().toString() == "In Progress" ) {
      return "Created->In Progress";  
    }
    else {
      return "Created";  
    }
    
  }

}

class Solution {
  public static void main(String[] args) {

    TodoList list1 = new TodoList(new AddedOrder(), "My Todos");
    Task task1 = new BaseTask("Fix lights", 2022, 05, 22);
    task1.changeStatus(new TaskStatusInProgress());
    Task task2 = new BaseTask("Attend Seminar", 2022, 05, 10);
    list1.addTask(task1);
    list1.addTask(task2);

    TodoList list2 = new TodoList(new TargetDates(), "CS 319");

    Task task3 = new BaseTask("Prepare iteration 1 reports", 2022, 04, 10);
    task3.changeStatus(new TaskStatusCompleted());
    
    Task task4 = new BaseTask("Submit design patterns HW", 2022, 04, 26);
    task4.changeStatus(new TaskStatusInProgress());
    
    Task task5 = new BaseTask("Address TA/Instructor feedback", 2022, 05, 02);
    TaskOption trackElapsedTime = new TrackElapsedTime(task5);

    list2.addTask(task3);
    list2.addTask(task4);
    list2.addTask(trackElapsedTime);

    TodoList list6 = new TodoList(new TargetDates(), "Implementation");

    Task task6 = new BaseTask("Define classes", 2022, 04, 20);
    task6.changeStatus(new TaskStatusCompleted());
    TaskOption task6a = new TrackStatusHistory(task6);
    
    Task task7 = new BaseTask("Design backend APIs", 2022, 04, 30);
    task7.changeStatus(new TaskStatusInProgress());
    
    Task task8 = new BaseTask("Implement front-end components", 2022, 05, 01);
    task8.changeStatus(new TaskStatusInProgress());
    TaskOption task8a = new TrackElapsedTime(task8);
    TaskOption task8b = new TrackStatusHistory(task8a);
    
    list6.addTask(task6a);
    list6.addTask(task7);
    list6.addTask(task8b);
    
    list2.addList(list6);
    
    TodoList list3 = new TodoList(new AddedOrder(), "Grocery");
    TodoList list4 = new TodoList(new AlphabeticalOrder(), "Fruits");

    Task task9 = new BaseTask("Apples", 2022, 04, 27);
    Task task10 = new BaseTask("Bananas", 2022, 04, 25);
    task10.changeStatus(new TaskStatusCompleted());
    Task task11 = new BaseTask("Oranges", 2022, 04, 22);
    task11.changeStatus(new TaskStatusCompleted());

    list4.addTask(task9);
    list4.addTask(task10);
    list4.addTask(task11);
    
    TodoList list5 = new TodoList(new AddedOrder(), "Diary");

    Task task12 = new BaseTask("Milk", 2022, 04, 29);
    task12.changeStatus(new TaskStatusCompleted());
    Task task13 = new BaseTask("Yoghurt", 2022, 04, 23);

    list5.addTask(task12);
    list5.addTask(task13);
    
    list3.addList(list4);
    list3.addList(list5);
    list1.addList(list2);
    list1.addList(list3);
    
    list1.contents();
  }
}
