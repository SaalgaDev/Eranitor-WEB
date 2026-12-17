package com.eranitor.tcc.testinfra;
import java.nio.file.*;
import java.util.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import com.eranitor.tcc.TccApplication;
/** Test-only caller of the approved disposable harness, never a production launcher. */
public class FrontendFixture {
 public static void main(String[] args) throws Exception {
  var db=PostgresHarness.startPersistence();
  try {
   db.preparePersistence();db.prepareRestRuntime();
   var options=new ArrayList<String>();db.runtimeProperties().forEach((k,v)->options.add("--"+k+"="+v));
   options.add("--server.port="+args[1]);options.add("--server.address=127.0.0.1");options.add("--spring.config.location=classpath:/application-test.properties");
   var app=new SpringApplicationBuilder(TccApplication.class).profiles("test").run(options.toArray(String[]::new));
   Runtime.getRuntime().addShutdownHook(new Thread(()->{app.close();db.close();}));
   var json=tools.jackson.databind.json.JsonMapper.builder().build();
   Files.writeString(Path.of(args[0]),json.writeValueAsString(Map.of("authorizationFile",db.authorizationFile().toString(),"backendPid",ProcessHandle.current().pid())));
   new java.util.concurrent.CountDownLatch(1).await();
  } catch(Exception|Error error) {db.close();throw error;}
 }
}
