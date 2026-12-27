#import <Foundation/Foundation.h>
#import <JavaScriptCore/JavaScriptCore.h>
static NSString *readLocalText(NSString *file){
  NSError *e=nil;
  NSString *s=[NSString stringWithContentsOfFile:file encoding:NSUTF8StringEncoding error:&e];
  NSCAssert(s,@"Missing %@ %@",file,e);
  return s;
}
int main(int argc,const char **argv) {
 @autoreleasepool{
  NSString *page=readLocalText(argc>=2?@(argv[1]):@"../outputs/Arcane Open.html");
  NSRange start=[page rangeOfString:@"<script>\n"],end=[page rangeOfString:@"const assets=new Array("];
  NSCAssert(start.location!=NSNotFound&&end.location!=NSNotFound,@"Game script");
  NSString *modules=[page substringWithRange:NSMakeRange(NSMaxRange(start),end.location-NSMaxRange(start))];
  NSString *environment=readLocalText(@"tests/native/macEnvironment.js");
  NSString *pre=readLocalText(@"tests/pre");
  NSString *support=@"\nconst memory={},assets=[];let testTime=0;localStorage.getItem=k=>memory[k]??null;localStorage.setItem=(k,v)=>memory[k]=v;const process={env:{BLESS:1}};const canon=(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])):v;assert.deepEqual=(a,b,msg)=>{if(JSON.stringify(a,canon)!==JSON.stringify(b,canon))throw Error(msg||'deep equality')};assert.notEqual=(a,b)=>assert(a!==b); \n";
  for(NSString *k in @[@"baselines",@"wildwood",@"chain",@"witness",@"enchant",@"shelf",@"tactics",@"original-copy",@"clear-saves",@"cuts",@"witch",@"campaign"]){
   @autoreleasepool{
    JSContext *c=[JSContext new];
    c.exceptionHandler=^(JSContext *cx,JSValue *v){NSLog(@"Exception %@ %@",v,v[@"stack"]);exit(3);};
    c[@"printLine"]=^(NSString *msg){NSLog(@"%@",msg);};
    [c evaluateScript:environment];
    NSString *test=readLocalText([@"tests/" stringByAppendingString:k]);
    [c evaluateScript:[NSString stringWithFormat:@"%@%@%@\n%@\n})()",modules,support,pre,test]];
    NSLog(@"Bundled card check passed %@",k);
   }
  }
 }
 return 0;
}
