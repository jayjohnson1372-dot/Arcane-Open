#import "GamePackage.h"

// Split the self-contained edition once, while packaging the release.
int main(int argc,const char **argv) {
    @autoreleasepool {
        if (argc!=3) return 1;
        NSURL *game=[NSURL fileURLWithPath:@(argv[1])];
        NSURL *dir=[NSURL fileURLWithPath:@(argv[2]) isDirectory:YES];
        NSURL *page=smallGamePage(game,dir,YES);
        if (!page || !completeBuild(page)) return 2;
        NSFileManager *fm=NSFileManager.defaultManager;
        if (![fm removeItemAtURL:[dir URLByAppendingPathComponent:@"version.plist"] error:nil]) return 3;
        if (![fm moveItemAtURL:page toURL:[dir URLByAppendingPathComponent:@"Arcane Open.html"] error:nil]) return 4;
    }
    return 0;
}
