#import "GameSource.h"
#include <stdio.h>
#include <string.h>

// Keep WebKit's page small. The published file remains a self-contained game
// for browsers. Only the numbered image records emitted by build.py are split
// off here. No filenames or destinations come from the game's contents.
static NSURL *smallGamePage(NSURL *source, NSURL *folder, BOOL refresh) {
    if (!source || !folder) return nil;
    NSFileManager *fs = NSFileManager.defaultManager;
    NSArray *version = stamp(source);
    if (!version) return nil;
    NSURL *manifest = [folder URLByAppendingPathComponent:@"version.plist"];
    NSURL *page = [folder URLByAppendingPathComponent:@"index.html"];
    if (!refresh) {
        NSDictionary *m = [NSDictionary dictionaryWithContentsOfURL:manifest error:nil];
        if ([m[@"source"] isEqual:version] && [m[@"page"] isEqual:stamp(page)] &&
            [m[@"art"] isKindOfClass:NSArray.class] && [m[@"art"] count]) {
            BOOL complete = YES;
            for (NSDictionary *entry in m[@"art"]) {
                NSURL *url = [folder URLByAppendingPathComponent:entry[@"filename"]];
                if (![stamp(url) isEqual:entry[@"stamp"]]) { complete = NO; break; }
            }
            if (complete) return page;
        }
    }
    if (![fs createDirectoryAtURL:folder withIntermediateDirectories:YES attributes:@{NSFilePosixPermissions:@0700} error:nil]) return nil;
    FILE *f = fopen(source.fileSystemRepresentation, "rb");
    if (!f) return nil;
    char *line = NULL;
    size_t cap = 0;
    ssize_t n;
    NSUInteger expected = 0;
    NSMutableData *html = [NSMutableData data];
    NSMutableArray *art = [NSMutableArray array];
    NSMutableIndexSet *seen = [NSMutableIndexSet indexSet];
    static const char image[] = "<script>window.arcaneImage(";
    BOOL valid = YES;
    while ((n = getline(&line, &cap, f)) > 0) @autoreleasepool {
        if (strncmp(line, image, sizeof(image)-1)) {
            unsigned count;
            if (sscanf(line, "<script>window.arcaneFinish(%u)", &count)==1) expected=count;
            if (html.length + n > 12*1024*1024) { valid = NO; break; }
            [html appendBytes:line length:n];
            continue;
        }
        unsigned i;
        char kind[5] = {0};
        int offset = 0;
        if (sscanf(line, "<script>window.arcaneImage(%u,\"data:image/%4[a-z];base64,%n", &i, kind, &offset)!=2 ||
            offset<=0 || (strcmp(kind,"webp") && strcmp(kind,"png")) || i>9999 || [seen containsIndex:i]) {
            valid = NO; break;
        }
        [seen addIndex:i];
        char *end = strchr(line+offset, '"');
        if (!end || strncmp(end,"\")</script>",11)) { valid = NO; break; }
        NSData *encoded = [NSData dataWithBytesNoCopy:line+offset length:end-(line+offset) freeWhenDone:NO];
        NSData *bytes = [[NSData alloc] initWithBase64EncodedData:encoded options:0];
        NSString *name = [NSString stringWithFormat:@"art-%u.%s",i,kind];
        NSURL *url = [folder URLByAppendingPathComponent:name];
        if (!bytes.length || ![bytes writeToURL:url options:NSDataWritingAtomic error:nil]) { valid = NO; break; }
        NSArray *token = stamp(url);
        if (!token) { valid = NO; break; }
        [art addObject:@{@"filename":name,@"stamp":token}];
        NSString *tag = [NSString stringWithFormat:@"<script>window.arcaneImage(%u,\"%@\")</script>\n",i,name];
        [html appendData:[tag dataUsingEncoding:NSUTF8StringEncoding]];
    }
    free(line);
    valid = valid && !ferror(f);
    fclose(f);
    if (!valid || !expected || expected!=art.count || ![version isEqual:stamp(source)]) return nil;
    if (![html writeToURL:page options:NSDataWritingAtomic error:nil] || !completeBuild(page)) return nil;
    NSArray *p = stamp(page);
    if (!p) return nil;
    // XML plists lose the sub-second modification dates used by stamp().
    NSDictionary *record = @{@"source":version,@"page":p,@"art":art};
    NSData *packed = [NSPropertyListSerialization dataWithPropertyList:record format:NSPropertyListBinaryFormat_v1_0 options:0 error:nil];
    [packed writeToURL:manifest options:NSDataWritingAtomic error:nil];
    return page;
}
