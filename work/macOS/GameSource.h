#import <Foundation/Foundation.h>

// The publishing script replaces the HTML atomically. Checking the inode as
// well as the modification date also catches a replacement of the same size.
static NSArray *stamp(NSURL *file) {
    NSDictionary *a = [NSFileManager.defaultManager attributesOfItemAtPath:file.path error:nil];
    if (![a[NSFileType] isEqual:NSFileTypeRegular] || ![a[NSFileSize] unsignedLongLongValue]) return nil;
    return @[file.path, a[NSFileSystemFileNumber], a[NSFileModificationDate], a[NSFileSize]];
}

static BOOL completeBuild(NSURL *file) {
    // Ignore an interrupted in-place build. The game is self-contained.
    NSFileHandle *f = [NSFileHandle fileHandleForReadingFromURL:file error:nil];
    if (!f) return NO;
    unsigned long long size = 0;
    if (![f seekToEndReturningOffset:&size error:nil] || size < 64) return NO;
    if (![f seekToOffset:0 error:nil]) return NO;
    NSData *first = [f readDataUpToLength:512 error:nil];
    if (![f seekToOffset:size > 512 ? size-512 : 0 error:nil]) return NO;
    NSData *last = [f readDataUpToLength:512 error:nil];
    [f closeAndReturnError:nil];
    if (!first.length || !last.length) return NO;
    NSData *name = [@"<title>Arcane Open</title>" dataUsingEncoding:NSUTF8StringEncoding];
    NSData *ending = [@"</html>" dataUsingEncoding:NSUTF8StringEncoding];
    return [first rangeOfData:name options:0 range:NSMakeRange(0,first.length)].location != NSNotFound &&
           [last rangeOfData:ending options:0 range:NSMakeRange(0,last.length)].location != NSNotFound;
}

@interface GameSource : NSObject
@property(nonatomic, strong) NSURL *published;
@property(nonatomic, strong) NSURL *builtin;
@property(nonatomic, copy) NSArray *playing;
@property(nonatomic, copy) NSArray *pending;
@property(nonatomic, copy) NSArray *failed;
@end

@implementation GameSource
- (NSURL *)bestVersion {
    NSArray *v = stamp(self.published);
    if (v && ![v isEqual:self.failed] && completeBuild(self.published)) return self.published;
    return self.builtin;
}
- (BOOL)readyToCheckTitle:(BOOL)manual {
    NSArray *v = stamp(self.published);
    if (manual) self.failed = nil;
    if (!v || [v isEqual:self.playing] || [v isEqual:self.failed]) {
        self.pending = nil;
        return NO;
    }
    // Wait for two polls with the same version before changing a live window.
    BOOL stable = [v isEqual:self.pending];
    self.pending = v;
    return (manual || stable) && completeBuild(self.published);
}
- (BOOL)readyToApply:(NSArray *)expected atTitle:(BOOL)atTitle {
    return atTitle && expected && [expected isEqual:self.pending] &&
           [expected isEqual:stamp(self.published)] && completeBuild(self.published);
}
@end
